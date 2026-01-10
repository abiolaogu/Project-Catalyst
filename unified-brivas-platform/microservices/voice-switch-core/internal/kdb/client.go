package kdb

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"io"
	"net"
	"sync"
	"time"

	"github.com/google/uuid"
)

// Client represents a kdb+ IPC client
type Client struct {
	host    string
	port    int
	conn    net.Conn
	mu      sync.Mutex
	timeout time.Duration
	msgBuf  bytes.Buffer
}

// Config holds kdb+ connection configuration
type Config struct {
	Host          string
	Port          int
	User          string
	Password      string
	Timeout       time.Duration
	RetryAttempts int
	RetryDelay    time.Duration
}

// DefaultConfig returns default kdb+ configuration
func DefaultConfig() *Config {
	return &Config{
		Host:          "localhost",
		Port:          5000,
		Timeout:       30 * time.Second,
		RetryAttempts: 3,
		RetryDelay:    time.Second,
	}
}

// NewClient creates a new kdb+ client
func NewClient(config *Config) (*Client, error) {
	if config == nil {
		config = DefaultConfig()
	}

	client := &Client{
		host:    config.Host,
		port:    config.Port,
		timeout: config.Timeout,
	}

	var err error
	for i := 0; i < config.RetryAttempts; i++ {
		err = client.connect(config.User, config.Password)
		if err == nil {
			return client, nil
		}
		time.Sleep(config.RetryDelay)
	}

	return nil, fmt.Errorf("failed to connect after %d attempts: %w", config.RetryAttempts, err)
}

// connect establishes connection to kdb+ server
func (c *Client) connect(user, password string) error {
	addr := fmt.Sprintf("%s:%d", c.host, c.port)
	conn, err := net.DialTimeout("tcp", addr, c.timeout)
	if err != nil {
		return fmt.Errorf("dial error: %w", err)
	}

	// Send capability byte and credentials
	credentials := fmt.Sprintf("%s:%s", user, password)
	authMsg := append([]byte(credentials), 3, 0) // capability byte 3 for compression
	if _, err := conn.Write(authMsg); err != nil {
		conn.Close()
		return fmt.Errorf("auth write error: %w", err)
	}

	// Read capability response
	resp := make([]byte, 1)
	if _, err := conn.Read(resp); err != nil {
		conn.Close()
		return fmt.Errorf("auth response error: %w", err)
	}

	c.conn = conn
	return nil
}

// Close closes the connection
func (c *Client) Close() error {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.conn != nil {
		return c.conn.Close()
	}
	return nil
}

// kdb+ IPC message types
const (
	msgAsync = 0
	msgSync  = 1
	msgResp  = 2
)

// kdb+ type bytes (all int8 for consistency with signed type indicators)
const (
	kBool      int8 = -1
	kGUID      int8 = -2
	kByte      int8 = -4
	kShort     int8 = -5
	kInt       int8 = -6
	kLong      int8 = -7
	kReal      int8 = -8
	kFloat     int8 = -9
	kChar      int8 = -10
	kSymbol    int8 = -11
	kTimestamp int8 = -12
	kDate      int8 = -14
	kTimespan  int8 = -16
	kTime      int8 = -19

	kBoolList      int8 = 1
	kGUIDList      int8 = 2
	kByteList      int8 = 4
	kShortList     int8 = 5
	kIntList       int8 = 6
	kLongList      int8 = 7
	kRealList      int8 = 8
	kFloatList     int8 = 9
	kCharList      int8 = 10
	kSymbolList    int8 = 11
	kTimestampList int8 = 12
	kDateList      int8 = 14
	kTimespanList  int8 = 16
	kTimeList      int8 = 19

	kTable       int8 = 98
	kDict        int8 = 99
	kFunc        int8 = 100
	kError       int8 = -128
	kNil         int8 = 101
	kGeneralList int8 = 0
)

// toByte converts int8 type indicator to byte for wire protocol
func toByte(t int8) byte {
	return byte(t)
}

// Query executes a synchronous query and returns the result
func (c *Client) Query(query string) (interface{}, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	if err := c.send(msgSync, query); err != nil {
		return nil, fmt.Errorf("send error: %w", err)
	}

	return c.receive()
}

// Async sends an asynchronous message (fire and forget)
func (c *Client) Async(query string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.send(msgAsync, query)
}

// send sends a message to kdb+
func (c *Client) send(msgType byte, data interface{}) error {
	c.msgBuf.Reset()

	// Serialize data
	if err := c.serialize(&c.msgBuf, data); err != nil {
		return err
	}

	// Build header
	header := make([]byte, 8)
	header[0] = 1                                                       // little endian
	header[1] = msgType                                                 // message type
	binary.LittleEndian.PutUint32(header[4:], uint32(8+c.msgBuf.Len())) // total length

	// Send header + data
	if _, err := c.conn.Write(header); err != nil {
		return err
	}
	if _, err := c.conn.Write(c.msgBuf.Bytes()); err != nil {
		return err
	}

	return nil
}

// receive reads a response from kdb+
func (c *Client) receive() (interface{}, error) {
	// Read header
	header := make([]byte, 8)
	if _, err := io.ReadFull(c.conn, header); err != nil {
		return nil, fmt.Errorf("header read error: %w", err)
	}

	// Parse header
	littleEndian := header[0] == 1
	// msgType := header[1]
	var length uint32
	if littleEndian {
		length = binary.LittleEndian.Uint32(header[4:])
	} else {
		length = binary.BigEndian.Uint32(header[4:])
	}

	// Read data
	data := make([]byte, length-8)
	if _, err := io.ReadFull(c.conn, data); err != nil {
		return nil, fmt.Errorf("data read error: %w", err)
	}

	// Deserialize
	return c.deserialize(bytes.NewReader(data), littleEndian)
}

// serialize converts Go data to kdb+ IPC format
func (c *Client) serialize(buf *bytes.Buffer, data interface{}) error {
	switch v := data.(type) {
	case string:
		// Serialize as char list (string)
		buf.WriteByte(toByte(kCharList))
		buf.WriteByte(0) // attributes
		binary.Write(buf, binary.LittleEndian, int32(len(v)))
		buf.WriteString(v)
	case int64:
		buf.WriteByte(toByte(kLong))
		binary.Write(buf, binary.LittleEndian, v)
	case float64:
		buf.WriteByte(toByte(kFloat))
		binary.Write(buf, binary.LittleEndian, v)
	case bool:
		buf.WriteByte(toByte(kBool))
		if v {
			buf.WriteByte(1)
		} else {
			buf.WriteByte(0)
		}
	case uuid.UUID:
		buf.WriteByte(toByte(kGUID))
		buf.Write(v[:])
	case []interface{}:
		buf.WriteByte(toByte(kGeneralList))
		buf.WriteByte(0) // attributes
		binary.Write(buf, binary.LittleEndian, int32(len(v)))
		for _, item := range v {
			if err := c.serialize(buf, item); err != nil {
				return err
			}
		}
	case map[string]interface{}:
		buf.WriteByte(toByte(kDict))
		// Keys
		keys := make([]interface{}, 0, len(v))
		vals := make([]interface{}, 0, len(v))
		for k, val := range v {
			keys = append(keys, k)
			vals = append(vals, val)
		}
		if err := c.serialize(buf, keys); err != nil {
			return err
		}
		if err := c.serialize(buf, vals); err != nil {
			return err
		}
	case nil:
		buf.WriteByte(toByte(kNil))
		buf.WriteByte(0)
	default:
		return fmt.Errorf("unsupported type: %T", data)
	}
	return nil
}

// deserialize converts kdb+ IPC data to Go types
func (c *Client) deserialize(r *bytes.Reader, littleEndian bool) (interface{}, error) {
	typeByte, err := r.ReadByte()
	if err != nil {
		return nil, err
	}

	switch int8(typeByte) {
	case kError:
		// Read error string
		data, _ := io.ReadAll(r)
		return nil, fmt.Errorf("kdb+ error: %s", string(data))
	case kBool:
		b, _ := r.ReadByte()
		return b != 0, nil
	case kByte:
		b, _ := r.ReadByte()
		return b, nil
	case kShort:
		var v int16
		binary.Read(r, binary.LittleEndian, &v)
		return v, nil
	case kInt:
		var v int32
		binary.Read(r, binary.LittleEndian, &v)
		return v, nil
	case kLong:
		var v int64
		binary.Read(r, binary.LittleEndian, &v)
		return v, nil
	case kReal:
		var v float32
		binary.Read(r, binary.LittleEndian, &v)
		return v, nil
	case kFloat:
		var v float64
		binary.Read(r, binary.LittleEndian, &v)
		return v, nil
	case kChar:
		b, _ := r.ReadByte()
		return string(b), nil
	case kSymbol:
		return c.readSymbol(r)
	case kTimestamp:
		var v int64
		binary.Read(r, binary.LittleEndian, &v)
		// Convert from kdb+ timestamp (nanos since 2000.01.01) to Go time
		epoch := time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)
		return epoch.Add(time.Duration(v)), nil
	case kGUID:
		guid := make([]byte, 16)
		r.Read(guid)
		u, _ := uuid.FromBytes(guid)
		return u, nil

	// Lists
	case kBoolList:
		return c.readBoolList(r)
	case kByteList:
		return c.readByteList(r)
	case kShortList:
		return c.readShortList(r)
	case kIntList:
		return c.readIntList(r)
	case kLongList:
		return c.readLongList(r)
	case kRealList:
		return c.readRealList(r)
	case kFloatList:
		return c.readFloatList(r)
	case kCharList:
		return c.readCharList(r)
	case kSymbolList:
		return c.readSymbolList(r)
	case kTimestampList:
		return c.readTimestampList(r)
	case kGUIDList:
		return c.readGUIDList(r)
	case kGeneralList:
		return c.readGeneralList(r, littleEndian)

	case kTable:
		return c.readTable(r, littleEndian)
	case kDict:
		return c.readDict(r, littleEndian)
	case kNil:
		r.ReadByte() // skip attribute byte
		return nil, nil

	default:
		return nil, fmt.Errorf("unknown type: %d", typeByte)
	}
}

func (c *Client) readSymbol(r *bytes.Reader) (string, error) {
	var buf bytes.Buffer
	for {
		b, err := r.ReadByte()
		if err != nil || b == 0 {
			break
		}
		buf.WriteByte(b)
	}
	return buf.String(), nil
}

func (c *Client) readBoolList(r *bytes.Reader) ([]bool, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]bool, n)
	for i := range result {
		b, _ := r.ReadByte()
		result[i] = b != 0
	}
	return result, nil
}

func (c *Client) readByteList(r *bytes.Reader) ([]byte, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]byte, n)
	r.Read(result)
	return result, nil
}

func (c *Client) readShortList(r *bytes.Reader) ([]int16, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]int16, n)
	for i := range result {
		binary.Read(r, binary.LittleEndian, &result[i])
	}
	return result, nil
}

func (c *Client) readIntList(r *bytes.Reader) ([]int32, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]int32, n)
	for i := range result {
		binary.Read(r, binary.LittleEndian, &result[i])
	}
	return result, nil
}

func (c *Client) readLongList(r *bytes.Reader) ([]int64, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]int64, n)
	for i := range result {
		binary.Read(r, binary.LittleEndian, &result[i])
	}
	return result, nil
}

func (c *Client) readRealList(r *bytes.Reader) ([]float32, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]float32, n)
	for i := range result {
		binary.Read(r, binary.LittleEndian, &result[i])
	}
	return result, nil
}

func (c *Client) readFloatList(r *bytes.Reader) ([]float64, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]float64, n)
	for i := range result {
		binary.Read(r, binary.LittleEndian, &result[i])
	}
	return result, nil
}

func (c *Client) readCharList(r *bytes.Reader) (string, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	buf := make([]byte, n)
	r.Read(buf)
	return string(buf), nil
}

func (c *Client) readSymbolList(r *bytes.Reader) ([]string, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]string, n)
	for i := range result {
		result[i], _ = c.readSymbol(r)
	}
	return result, nil
}

func (c *Client) readTimestampList(r *bytes.Reader) ([]time.Time, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]time.Time, n)
	epoch := time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)
	for i := range result {
		var v int64
		binary.Read(r, binary.LittleEndian, &v)
		result[i] = epoch.Add(time.Duration(v))
	}
	return result, nil
}

func (c *Client) readGUIDList(r *bytes.Reader) ([]uuid.UUID, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]uuid.UUID, n)
	for i := range result {
		guid := make([]byte, 16)
		r.Read(guid)
		result[i], _ = uuid.FromBytes(guid)
	}
	return result, nil
}

func (c *Client) readGeneralList(r *bytes.Reader, littleEndian bool) ([]interface{}, error) {
	r.ReadByte() // attributes
	var n int32
	binary.Read(r, binary.LittleEndian, &n)
	result := make([]interface{}, n)
	for i := range result {
		var err error
		result[i], err = c.deserialize(r, littleEndian)
		if err != nil {
			return nil, err
		}
	}
	return result, nil
}

func (c *Client) readTable(r *bytes.Reader, littleEndian bool) (map[string]interface{}, error) {
	r.ReadByte() // attributes
	r.ReadByte() // dict type marker

	// Read keys (column names)
	keys, err := c.deserialize(r, littleEndian)
	if err != nil {
		return nil, err
	}

	// Read values (column data)
	vals, err := c.deserialize(r, littleEndian)
	if err != nil {
		return nil, err
	}

	// Build table as map
	colNames, ok := keys.([]string)
	if !ok {
		return nil, fmt.Errorf("expected string keys for table")
	}

	colData, ok := vals.([]interface{})
	if !ok {
		return nil, fmt.Errorf("expected list values for table")
	}

	result := make(map[string]interface{})
	for i, name := range colNames {
		if i < len(colData) {
			result[name] = colData[i]
		}
	}

	return result, nil
}

func (c *Client) readDict(r *bytes.Reader, littleEndian bool) (map[string]interface{}, error) {
	keys, err := c.deserialize(r, littleEndian)
	if err != nil {
		return nil, err
	}

	vals, err := c.deserialize(r, littleEndian)
	if err != nil {
		return nil, err
	}

	result := make(map[string]interface{})

	switch k := keys.(type) {
	case []string:
		v, ok := vals.([]interface{})
		if !ok {
			return nil, fmt.Errorf("mismatched dict types")
		}
		for i, key := range k {
			if i < len(v) {
				result[key] = v[i]
			}
		}
	default:
		result["keys"] = keys
		result["values"] = vals
	}

	return result, nil
}
