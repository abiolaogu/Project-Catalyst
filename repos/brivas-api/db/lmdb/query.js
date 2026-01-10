const { lmdb_collections } = require("./models")

exports.bulkInsertSms = async (data) => {
    lmdb_collections.smsHistory.transaction(() => {
        for (const item of data){
            lmdb_collections.smsHistory.putSync(item.rid, item)
        }  
    })
}