const cron = require('node-cron');
const { Op } = require('sequelize');
const { subscriptions, smsUssdService } = require('../db/base/models');
const { pushServiceToZoho, updateServiceInZoho, getDateTimeWithIntl } = require('../helpers/utils');
const moment = require('moment-timezone');
const { ZOHO_LAYOUT_IDS, ZOHO_SCHEMA_NAMES } = require('../helpers/consts');

// Flag to track update completion
let updateCompleted = false;

async function updateZohoRecordsBatch() {
  const batchSize = 100; // Number of records per batch for updating
  let offset = 0;
  let totalUpdated = 0;

  console.log('=== STARTING ZOHO AMOUNT UPDATE PROCESS ===');
  console.log('Update batch size:', batchSize);

  const startDate = new Date('2025-04-01T00:00:00Z');
  const endDate = new Date('2025-05-13T23:59:59Z');

  console.log('Update date range - Start:', startDate);
  console.log('Update date range - End:', endDate);

  while (true) {
    console.log(`\n--- Processing update batch, offset: ${offset} ---`);
    
    try {
      // Fetch records to update from local database (only processed records)
      const recordsToUpdate = await subscriptions.findAll({
        where: {
          createdAt: {
            [Op.between]: [startDate, endDate]
          },
          processed: true // Only update already processed records
        },
        attributes: ['id', 'productId', 'network', 'payload', 'createdAt'],
        limit: batchSize,
        offset: offset
      });

      console.log(`Found ${recordsToUpdate.length} records to update in this batch`);

      if (recordsToUpdate.length === 0) {
        console.log('No more records to update. Update process completed.');
        break;
      }

      // Log some sample records
      console.log('Sample records to update:');
      recordsToUpdate.slice(0, 3).forEach((record, index) => {
        console.log(`  ${index + 1}. ID: ${record.id}, ProductID: ${record.productId}, Network: ${record.network}, Created: ${record.createdAt}`);
      });

      // Get pricePoint data for these records
      const productIds = [...new Set(recordsToUpdate.map(r => r.productId))].filter(id => id !== undefined && id !== null);
      console.log('Unique product IDs in this batch:', productIds);

      const smsUssdServices = await smsUssdService.findAll({
        where: {
          productId: {
            [Op.in]: productIds
          }
        },
        attributes: ['id', 'pricePoint']
      });

      console.log(`Found ${smsUssdServices.length} smsUssdService records for price lookup`);

      // Create a map for quick lookup
      const pricePointMap = {};
      smsUssdServices.forEach(service => {
        pricePointMap[service.serviceId] = service.pricePoint;
        console.log(`Price mapping: ProductID ${service.serviceId} -> Price ${service.pricePoint}`);
      });

      // Filter records based on network-specific criteria (same logic as before)
      const filteredRecords = recordsToUpdate.filter(record => {
        const payload = record.payload;
        const network = record.network?.toLowerCase();

        console.log(`Filtering record ID ${record.id}, Network: ${network}`);

        if (network === 'mtn') {
          // For MTN: check if result is "Success" or "success"
          const result = payload?.result;
          const isValid = result && (result.toLowerCase() === 'success');
          console.log(`  MTN record - Result: ${result}, Valid: ${isValid}`);
          return isValid;
        } else if (network === 'glo') {
          // For GLO: check if UpdateType is '1' or '3'
          const updateType = payload?.UpdateType;
          const isValid = updateType === '1' || updateType === '3';
          console.log(`  GLO record - UpdateType: ${updateType}, Valid: ${isValid}`);
          return isValid;
        }

        // For other networks, include all records
        console.log(`  Other network (${network}) - Including by default`);
        return true;
      });

      console.log(`After filtering: ${filteredRecords.length} valid records out of ${recordsToUpdate.length}`);

      if (filteredRecords.length === 0) {
        console.log('No valid records in this batch after filtering. Skipping to next batch...');
        offset += batchSize;
        continue;
      }

      // Prepare update data for Zoho
      const updateData = filteredRecords.map(record => {
        const pricePoint = pricePointMap[record.productId];
        const amount = pricePoint || record.payload.chargeAmount || 0;
        
        console.log(`Update data for record ID ${record.id} - ProductID: ${record.productId}, Amount: ${amount}`);

        return {
          Service_ID: record.productId,
          Amount: amount
        };
      });

      console.log(`Preparing to update ${updateData.length} records in Zoho`);
      console.log('Sample update data:', updateData.slice(0, 3));

      // Update records in Zoho
      const updateResponse = await updateServiceInZoho(updateData);
      console.log('Zoho update response:', updateResponse);

      if (!updateResponse.status) {
        console.error('Error updating records in Zoho:', updateResponse.msg);
        console.error('Continuing with next batch...');
      } else {
        totalUpdated += updateResponse.updatedCount || 0;
        console.log(`Successfully updated ${updateResponse.updatedCount || 0} records in Zoho in this batch`);
      }

      console.log(`Total updated so far: ${totalUpdated}`);
      console.log('Waiting 2 minutes before processing next update batch...');
      
      // Wait for 2 minutes before processing the next batch
      await new Promise(resolve => setTimeout(resolve, 2 * 60 * 1000));

      // Increment the offset for the next batch
      offset += batchSize;

    } catch (error) {
      console.error(`Error processing update batch at offset ${offset}:`, error);
      console.error('Error details:', error.message);
      console.error('Skipping this batch and continuing...');
      
      // Skip this batch and continue
      offset += batchSize;
      
      // Wait a bit before retrying
      await new Promise(resolve => setTimeout(resolve, 30000)); // 30 seconds
    }
  }

  console.log('=== ZOHO AMOUNT UPDATE PROCESS COMPLETED ===');
  console.log(`Total records updated: ${totalUpdated}`);
  updateCompleted = true;
  return totalUpdated;
}

async function processSubscriptionsBatch(startDate, endDate) {
  const batchSize = 100; // Number of records per batch
  let offset = 0; // Offset for pagination
  let totalProcessed = 0;

  console.log('=== STARTING SUBSCRIPTION PROCESSING ===');
  console.log('Processing start date:', startDate);
  console.log('Processing end date:', endDate);
  console.log('Processing batch size:', batchSize);
  
  while (true) {
    console.log(`\n--- Processing subscription batch, offset: ${offset} ---`);
    
    // Fetch a batch of records
    const records = await subscriptions.findAll({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        },
        processed: false
      },
      limit: batchSize,
      offset: offset
    });

    console.log(`Found ${records.length} unprocessed records in this batch`);

    if (records.length === 0) {
      console.log('No more records to process.');
      break; // Exit the loop if no records are left
    }

    // Log some sample records
    console.log('Sample records to process:');
    records.slice(0, 3).forEach((record, index) => {
      console.log(`  ${index + 1}. ID: ${record.id}, ProductID: ${record.productId}, Network: ${record.network}`);
    });

    // Get pricePoint data for these records
    const productIds = [...new Set(records.map(r => r.productId))];
    console.log('Unique product IDs in this batch:', productIds);

    const smsUssdServices = await smsUssdService.findAll({
      where: {
        id: {
          [Op.in]: productIds
        }
      },
      attributes: ['id', 'pricePoint']
    });

    console.log(`Found ${smsUssdServices.length} smsUssdService records for price lookup`);

    // Create a map for quick lookup
    const pricePointMap = {};
    smsUssdServices.forEach(service => {
      pricePointMap[service.id] = service.pricePoint;
      console.log(`Price mapping: ProductID ${service.id} -> Price ${service.pricePoint}`);
    });

    // Filter records based on network-specific criteria
    const filteredRecords = records.filter(record => {
      const payload = record.payload;
      const network = record.network?.toLowerCase();

      console.log(`Filtering record ID ${record.id}, Network: ${network}`);
      if (network === 'mtn') {
        // For MTN: check if result is "Success" or "success"
        const result = payload?.result;
        const isValid = result && (result.toLowerCase() === 'success');
        console.log(`  MTN record - Result: ${result}, Valid: ${isValid}`);
        return isValid;
      } else if (network === 'glo') {
        // For GLO: check if UpdateType is '1' or '3'
        const updateType = payload?.UpdateType;
        const isValid = updateType === '1' || updateType === '3';
        console.log(`  GLO record - UpdateType: ${updateType}, Valid: ${isValid}`);
        return isValid;
      }

      // For other networks, include all records
      console.log(`  Other network (${network}) - Including by default`);
      return true;
    });

    console.log(`After filtering: ${filteredRecords.length} valid records out of ${records.length}`);

    if (filteredRecords.length === 0) {
      console.log('No valid records in this batch after filtering. Skipping to next batch...');
      offset += batchSize;
      continue;
    }

    // Transform records into Zoho format
    const zohoRecords = filteredRecords.map(record => {
      let payload = record.payload;
      let timeCreated = record.createdAt.toISOString().slice(0, 19).replace('T', ' ');

      console.log(`Transforming record ID ${record.id} - Time created: ${timeCreated}`);

      // Format to ISO 8601 with timezone offset
      const formattedDate = moment.utc(timeCreated).format("YYYY-MM-DDTHH:mm:ssZ");
      console.log(`  Formatted date: ${formattedDate}`);

      // Get pricePoint from lookup map or fallback to payload.chargeAmount
      const pricePoint = pricePointMap[record.productId];
      const amount = pricePoint || payload.chargeAmount || 0;
      
      console.log(`  Price lookup - ProductID: ${record.productId}, PricePoint: ${pricePoint}, ChargeAmount: ${payload.chargeAmount}, Final Amount: ${amount}`);

      const zohoRecord = {
        Layout: {
          id: ZOHO_LAYOUT_IDS.VAS_SERVICE
        },
        Name: ZOHO_SCHEMA_NAMES.VAS_SERVICE,
        Service_Name: payload.ServiceList || payload.serviceType,
        Service_ID: record.productId,
        MNO: record.network,
        MSISDN: payload.From || payload.callingParty,
        Transaction_ID: payload.OrderMsgId || payload.sequenceNo,
        Amount: amount,
        Start_Time: payload.EffectiveTime || payload.processingTime,
        End_Time: payload.ExpiryTime || '',
        Timestamp: formattedDate
      };

      console.log(`  Zoho record created for ID ${record.id}:`, JSON.stringify(zohoRecord, null, 2));
      return zohoRecord;
    });

    console.log(`Sending ${zohoRecords.length} records to Zoho...`);

    // Send the batch to Zoho
    const zohoResponse = await pushServiceToZoho(zohoRecords);
    console.log('Zoho push response:', zohoResponse);

    if (!zohoResponse || !zohoResponse.status) {
      console.error('Error sending data to Zoho:', zohoResponse);
      throw new Error('Error sending data to Zoho');
    }
    
    // Mark the processed records
    const updateResult = await subscriptions.update(
      { processed: true },
      {
        where: {
          id: filteredRecords.map(r => r.id)
        }
      }
    );

    totalProcessed += filteredRecords.length;
    console.log(`Successfully processed batch of ${filteredRecords.length} records`);
    console.log(`Updated ${updateResult[0]} records as processed in database`);
    console.log(`Total processed so far: ${totalProcessed}`);

    console.log('Waiting 2 minutes before processing next batch...');
    // Wait for 2 minutes before processing the next batch
    await new Promise(resolve => setTimeout(resolve, 2 * 60 * 1000));

    // Increment the offset for the next batch
    offset += batchSize;
  }

  console.log('=== SUBSCRIPTION PROCESSING COMPLETED ===');
  console.log(`Total records processed: ${totalProcessed}`);
  return totalProcessed;
}

// Update cron job - runs at 10:51 AM every day
const updateJob = cron.schedule('53 9 * * *', async () => {
  try {
    // Log the current time in WAT
    const currentTime = moment().tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss');
    console.log(` STARTING ZOHO AMOUNT UPDATE JOB at ${currentTime} (WAT)...`);
    console.log('='.repeat(60));
    
    // Reset update flag
    updateCompleted = false;
    
    console.log('Starting amount update for existing Zoho records (April 1 - May 13, 2025)...');
    const updatedCount = await updateZohoRecordsBatch();
    
    console.log('='.repeat(60));
    console.log(` COMPLETED ZOHO AMOUNT UPDATE JOB - Total updated: ${updatedCount}`);
    console.log(`Finished at: ${moment().tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss')} (WAT)`);
    
  } catch (error) {
    console.error('='.repeat(60));
    console.error(' ERROR IN ZOHO AMOUNT UPDATE JOB:', error);
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('='.repeat(60));
    throw new Error('Error in Zoho amount update job: ' + error.message);
  }
}, {
  scheduled: false // Start as disabled
});

// Processing cron job - runs at 11:00 AM every day (only after update is complete)
const scheduledJob = cron.schedule('00 11 * * *', async () => {
  try {
    // Log the current time in WAT
    const currentTime = moment().tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss');
    console.log(`\n STARTING VAS SUBSCRIPTION PROCESSING JOB at ${currentTime} (WAT)...`);
    console.log('='.repeat(60));
    
    // Check if update has been completed
    if (!updateCompleted) {
      console.log('Processing will be attempted in the next scheduled run.');
      return;
    }
    
    // Find the last processed record to determine where to start new processing
    const lastProcessedRecord = await subscriptions.findOne({
      where: {
        processed: true
      },
      order: [['createdAt', 'DESC']],
      attributes: ['createdAt']
    });

    let startDate;
    if (lastProcessedRecord) {
      // Start from the day after the last processed record
      startDate = new Date(lastProcessedRecord.createdAt);
      startDate.setDate(startDate.getDate() + 1);
      startDate = startDate.toISOString().slice(0, 19).replace('T', ' ');
      console.log(`Last processed record found. Starting from: ${startDate}`);
    } else {
      // Fallback to original start date if no processed records found
      startDate = new Date('2025-04-01T00:00:00Z').toISOString().slice(0, 19).replace('T', ' ');
      console.log(`No processed records found. Starting from default: ${startDate}`);
    }
    
    const endDate = new Date('2025-06-21T23:59:59Z').toISOString().slice(0, 19).replace('T', ' ');
    
    console.log('Starting VAS subscription batch processing...');
    console.log(` Date range: ${startDate} to ${endDate}`);
    
    const processedCount = await processSubscriptionsBatch(startDate, endDate);
    
    console.log('='.repeat(60));
    console.log(` COMPLETED VAS SUBSCRIPTION PROCESSING JOB - Total processed: ${processedCount}`);
    console.log(`Finished at: ${moment().tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss')} (WAT)`);
    
  } catch (error) {
    console.error('='.repeat(60));
    console.error(' ERROR IN VAS SUBSCRIPTION PROCESSING JOB:', error);
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('='.repeat(60));
    throw new Error('Error in VAS subscription processing job: ' + error.message);
  }
}, {
  scheduled: false // Start as disabled
});


// Export the jobs and manual trigger functions
module.exports = {
  updateJob,
  scheduledJob,
  // triggerUpdateManually,
  // triggerProcessingManually,
  updateCompleted: () => updateCompleted
};



// const cron = require('node-cron');
// const { Op } = require('sequelize');
// const { subscriptions, smsUssdService } = require('../db/base/models');
// const { pushServiceToZoho, getDateTimeWithIntl } = require('../helpers/utils');
// const moment = require('moment-timezone');
// const { ZOHO_LAYOUT_IDS, ZOHO_SCHEMA_NAMES } = require('../helpers/consts');

// async function processSubscriptionsBatch(startDate, endDate) {
//   const batchSize = 100; // Number of records per batch
//   let offset = 0; // Offset for pagination

//   console.log('Start date ::: ', startDate);
//   console.log('End date ::: ', endDate);
//   console.log('Batch size ::: ', batchSize);
//   while (true) {
//     // Fetch a batch of records
//     const records = await subscriptions.findAll({
//       where: {
//         createdAt: {
//           [Op.between]: [startDate, endDate]
//         },
//         processed: false
//       },
//       limit: batchSize,
//       offset: offset
//     });

//     if (records.length === 0) {
//       console.log('No more records to process.');
//       break; // Exit the loop if no records are left
//     }

//     // Transform records into Zoho format
//     const zohoRecords = records.map(record => {
//       let payload;
//       let timeCreated = record.createdAt.toISOString().slice(0, 19).replace('T', ' ');

//       console.log('Time created ::: ', timeCreated);

//       // Format to ISO 8601 with timezone offset
//       const formattedDate = moment.utc(timeCreated).format("YYYY-MM-DDTHH:mm:ssZ");

//       console.log("Formatted Date:", formattedDate);

//       payload = record.payload;
      
//       const timeRange = getDateTimeWithIntl().split(' ');
//       // const timeArr = timeCreated.split(' ');
//       // const dateArr = timeCreated[0].replace(',', '').split('/');
//       // const time = `${dateArr[2]}-${dateArr[1]}-${dateArr[0]}T${timeArr[1]}`;

//       return {
//         Layout: {
//           id: ZOHO_LAYOUT_IDS.VAS_SERVICE
//         },
//         Name: ZOHO_SCHEMA_NAMES.VAS_SERVICE,
//         Service_Name: payload.ServiceList || payload.serviceType,
//         Service_ID: record.productId,
//         MNO: record.network,
//         MSISDN: payload.From || payload.callingParty,
//         Transaction_ID: payload.OrderMsgId || payload.sequenceNo,
//         Amount: payload.chargeAmount || 0,
//         Start_Time: payload.EffectiveTime || payload.processingTime,
//         End_Time: payload.ExpiryTime || '',
//         Timestamp: formattedDate
//       };
//     });

//     // Send the batch to Zoho
//     const zohoResponse = await pushServiceToZoho(zohoRecords);
//     console.log('Zoho response ::: ', zohoResponse);

//     if (!zohoResponse) {
//       console.error('Error sending data to Zoho:', zohoResponse);
//       throw new Error('Error sending data to Zoho');
//     }
//     // Mark the processed records
//     await subscriptions.update(
//       { processed: true },
//       {
//         where: {
//           id: records.map(r => r.id)
//         }
//       }
//     );

//     console.log(`Processed batch of ${records.length} records.`);

//     // Wait for 2 minutes before processing the next batch
//     await new Promise(resolve => setTimeout(resolve, 2 * 60 * 1000));

//     // Increment the offset for the next batch
//     offset += batchSize;
//   }
// }

// // Run at 2:37 PM every day
// const scheduledJob = cron.schedule('37 14 * * *', async () => {
//   try{
//     // Log the current time in WAT
//     const currentTime = moment().tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss');
//     console.log(`Starting VAS subscription batch processing at ${currentTime} (WAT)...`);
//     const startDate = new Date('2025-04-01T00:00:00Z').toISOString().slice(0, 19).replace('T', ' ');
//     const endDate = new Date('2025-05-13T23:59:59Z').toISOString().slice(0, 19).replace('T', ' ');
//     console.log('Starting VAS subscription batch processing for April 1 - May 13, 2025...');
//     const response = await processSubscriptionsBatch(startDate, endDate);
//     console.log('Response from processSubscriptionsBatch ::: ', response);
//     console.log('Completed VAS subscription batch processing for April 1 - May 13, 2025.');
//     }catch(error){
//       console.log('Error processing VAS subscription batch processing batch :::', error);
//       throw new Error('Error processing VAS subscription batch processing batch :::', error);
//     }
// });

// module.exports = scheduledJob;

