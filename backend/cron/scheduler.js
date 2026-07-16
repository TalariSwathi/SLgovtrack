// ═══════════════════════════════════════════════════════════════
// cron/scheduler.js – SLGovTrack Automated Scheduler v4
//
// Features:
// ✅ Node.js scraperEngine integration
// ✅ Scraper runs every 5 minutes
// ✅ Status updates every hour
// ✅ Deadline alerts 8 AM + 6 PM IST
// ═══════════════════════════════════════════════════════════════

const cron = require("node-cron");

const {
    runScraper: runNodeScraper
} = require("../scraper/scraperEngine");


const {
    sendSMS,
    SMS_TEMPLATES
} = require("../utils/sms");


const {
    sendDeadlineAlert
} = require("../config/mailer");


const STATIC_JOBS = require("../config/jobsData");


let User = null;
let Job = null;


try {
    User = require("../models/User");
}
catch(e){}


try {
    Job = require("../models/Job");
}
catch(e){}



// ===============================================================
// DATE HELPERS
// ===============================================================

function daysUntil(date){

    const today = new Date();

    today.setHours(
        0,
        0,
        0,
        0
    );


    const target = new Date(date);

    target.setHours(
        0,
        0,
        0,
        0
    );


    return Math.ceil(
        (target - today) / 86400000
    );

}



function calculateStatus(lastDate){

    if(!lastDate)
        return "upcoming";


    const days =
    daysUntil(lastDate);



    if(days < 0)
        return "closed";


    if(days === 0)
        return "today";


    if(days <= 7)
        return "closing";


    return "upcoming";

}



// ===============================================================
// DATABASE HELPERS
// ===============================================================


async function getAllJobs(){

    try{

        if(Job){

            const jobs =
            await Job.find({
                isActive:true
            });


            if(jobs.length)
                return jobs;

        }

    }
    catch(error){

        console.log(
            "Job fetch error:",
            error.message
        );

    }


    return STATIC_JOBS || [];

}




async function getSMSUsers(){

    try{

        if(User){

            return await User.find({

                "notifications.sms":true,
                isActive:true,
                phoneVerified:true

            });

        }

    }
    catch(e){}


    return [];

}




async function getEmailUsers(){

    try{

        if(User){

            return await User.find({

                "notifications.email":true,
                isActive:true,
                emailVerified:true

            });

        }

    }
    catch(e){}


    return [];

}




function jobMatchesUser(job,user){

    if(
        !user.preferredCategories ||
        user.preferredCategories.length===0
    )
        return true;



    return (

        user.preferredCategories.includes(job.cat)

        ||

        user.preferredCategories.includes(job.type)

    );

}



// ===============================================================
// NODE SCRAPER RUNNER
// ===============================================================


async function runScraper(){

    console.log("\n🕷️ ===============================");
    console.log("   GovTrack Node Scraper Started");
    console.log(
        "   Time:",
        new Date().toLocaleString("en-IN")
    );
    console.log("===============================\n");



    try{


        const result =
        await runNodeScraper({

            triggeredBy:"scheduler"

        });



        console.log(
            "✅ Scraper Completed"
        );


        if(result?.summary){

            console.log(
                "Inserted:",
                result.summary.totalInserted
            );


            console.log(
                "Updated:",
                result.summary.totalUpdated
            );

        }



        return result;


    }
    catch(error){


        console.error(
            "❌ Scraper Error:",
            error.message
        );


        return {

            success:false,

            error:error.message

        };

    }

}



// ===============================================================
// STATUS UPDATE
// ===============================================================


async function updateJobStatuses(){


    if(!Job)
        return;



    try{


        const jobs =
        await Job.find({
            isActive:true
        });



        let updated = 0;



        for(const job of jobs){


            const status =
            calculateStatus(
                job.lastDate
            );



            if(job.status !== status){


                await Job.updateOne(

                    {
                        _id:job._id
                    },

                    {

                        $set:{
                            status
                        }

                    }

                );


                updated++;

            }

        }



        if(updated){

            console.log(
                `🔄 Status updated: ${updated}`
            );

        }



    }
    catch(error){

        console.log(
            "Status update error:",
            error.message
        );

    }

}



// ===============================================================
// DEADLINE ALERTS
// ===============================================================


async function runDailyAlerts(){


    console.log(
        "\n⏰ Running deadline alerts..."
    );


    const jobs =
    await getAllJobs();


    const smsUsers =
    await getSMSUsers();


    const emailUsers =
    await getEmailUsers();



    let smsCount = 0;

    let emailCount = 0;



    for(const job of jobs){


        const lastDate =
        job.lastDate;



        if(!lastDate)
            continue;



        const days =
        daysUntil(lastDate);



        if(days === 0){


            for(const user of smsUsers){


                if(!jobMatchesUser(job,user))
                    continue;



                const result =
                await sendSMS(

                    user.phone,

                    SMS_TEMPLATES
                    .LAST_DATE_TODAY(
                        job.title
                    )

                );



                if(result.success)
                    smsCount++;


            }


        }



        if(days === 1){


            for(const user of smsUsers){


                if(!jobMatchesUser(job,user))
                    continue;



                const result =
                await sendSMS(

                    user.phone,

                    SMS_TEMPLATES
                    .DEADLINE_SOON(
                        job.title,
                        1
                    )

                );



                if(result.success)
                    smsCount++;

            }



            for(const user of emailUsers){


                if(!jobMatchesUser(job,user))
                    continue;



                await sendDeadlineAlert(

                    user.email,

                    user.name,

                    [
                        {

                            title:job.title,

                            org:job.org,

                            lastDate:
                            new Date(lastDate)
                            .toLocaleDateString(
                                "en-IN"
                            )

                        }
                    ]

                );


                emailCount++;

            }


        }


    }



    console.log(
        `✅ Alerts completed SMS:${smsCount} Email:${emailCount}`
    );


}



// ===============================================================
// START SCHEDULER
// ===============================================================


function startScheduler(){



    // Every 5 minutes

    cron.schedule(

        "*/5 * * * *",

        async()=>{


            await runScraper();

            await updateJobStatuses();


        },

        {
            timezone:"Asia/Kolkata"
        }

    );




    // Every hour

    cron.schedule(

        "0 * * * *",

        updateJobStatuses,

        {
            timezone:"Asia/Kolkata"
        }

    );




    // Morning alerts

    cron.schedule(

        "0 8 * * *",

        runDailyAlerts,

        {
            timezone:"Asia/Kolkata"
        }

    );




    // Evening alerts

    cron.schedule(

        "0 18 * * *",

        runDailyAlerts,

        {
            timezone:"Asia/Kolkata"
        }

    );




    console.log(
        "✅ Scheduler started:"
    );

    console.log(
        "   • Scraper : every 5 minutes"
    );

    console.log(
        "   • Status sync : every hour"
    );

    console.log(
        "   • Alerts : 8 AM + 6 PM IST"
    );




    // Initial scrape

    setTimeout(async()=>{


        console.log(
            "\n🚀 Running initial scrape..."
        );


        await runScraper();

        await updateJobStatuses();


    },5000);



}




module.exports = {

    startScheduler,

    runScraper,

    updateJobStatuses,

    runDailyAlerts

};