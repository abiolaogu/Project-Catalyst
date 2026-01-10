const { lmdb_env } = require("../../helpers/conn");

const lmdb_collections = {
  users: lmdb_env.openDB({ name: 'users' }),
  smsHistory: lmdb_env.openDB({name: "smsHistory"}),
  user_service_info: lmdb_env.openDB({name: "user_service_info"}),
  service_code : lmdb_env.openDB({name: "service_code"})
  
//   files: lmdb_env.openDB({ name: 'files', encoding: 'binary' }), // store binary files

};

module.exports = {
    lmdb_collections
}