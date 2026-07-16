// ===============================================================
// scraperEngine.js
// SLGovTrack Node.js Scraper Engine v3
// ===============================================================

"use strict";


const axios = require("axios");
const crypto = require("crypto");
const mongoose = require("mongoose");



let Job;

try {
    Job = require("../models/Job");
}
catch(e){}





// ===============================================================
// HTTP CLIENT
// ===============================================================

const http = axios.create({

    timeout:20000,

    headers:{
        "User-Agent":
        "Mozilla/5.0 Windows Chrome",

        "Accept-Language":
        "en-IN,en;q=0.9"
    }

});





// ===============================================================
// HELPERS
// ===============================================================


const clean = (text)=>{

    return (text || "")
    .replace(/\s+/g," ")
    .trim();

};



const stableId = (title,org)=>{

    return crypto
    .createHash("md5")
    .update(
        `${title}-${org}`.toLowerCase()
    )
    .digest("hex");

};





const fetchJson = async(url)=>{


    const response =
    await http.get(url);


    return response.data;

};







// ===============================================================
// SSC SCRAPER
// ===============================================================


async function scrapeSsc(){


    const notices=[];


    try{


        console.log(
            "      📌 Using SSC API..."
        );



        const url =
        "https://ssc.gov.in/api/general-website/portal/notice-boards?page=1&limit=20&contentType=notice-boards&key=createdAt&order=DESC&isAttachment=true&language=english&attributes=id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt";



        const data =
        await fetchJson(url);



        const items =
        data.data || [];



        for(const item of items.slice(0,20)){


            let pdf="";



            if(
                item.attachments &&
                item.attachments.length>0
            ){


                pdf =
                "https://ssc.gov.in/" +
                item.attachments[0]
                .path
                .replace(/\\/g,"/");


            }



            notices.push({


                scrapeId:item.id,


                title:
                clean(item.headline),



                org:
                "Staff Selection Commission",



                cat:
                "ssc",



                website:
                "https://ssc.gov.in",



                pdf,



                dateStr:
                item.createdAt || "",



                source:
                "ssc.gov.in"


            });


        }



        return notices;



    }
    catch(error){


        console.log(
            "SSC API Failed:",
            error.message
        );


        return [];

    }

}









// ===============================================================
// DATABASE UPSERT
// ===============================================================


async function saveJobs(notices){


    if(
        !Job ||
        mongoose.connection.readyState !==1
    ){

        return {
            inserted:0,
            updated:0,
            duplicates:0
        };

    }



    let inserted=0;
    let updated=0;
    let duplicates=0;



    for(const notice of notices){



        try{


            const id =
            notice.scrapeId ||
            stableId(
                notice.title,
                notice.org
            );



            const exists =
            await Job.findOne({
                scrapeId:id
            });



            if(!exists){



                await Job.create({


                    scrapeId:id,


                    jobId:
                    Date.now(),



                    title:
                    notice.title,



                    org:
                    notice.org,



                    cat:
                    notice.cat,



                    type:
                    notice.cat,



                    website:
                    notice.website,



                    pdf:
                    notice.pdf,



                    source:
                    notice.source,



                    lastDate:
                    notice.dateStr
                    ?
                    new Date(notice.dateStr)
                    :
                    null,



                    status:
                    "upcoming",



                    isActive:true,



                    scrapedAt:
                    new Date()


                });



                inserted++;


            }
            else{


                await Job.updateOne(

                    {
                        scrapeId:id
                    },

                    {
                        $set:{
                            pdf:
                            notice.pdf,

                            scrapedAt:
                            new Date(),

                            isActive:true
                        }
                    }

                );


                updated++;


            }


        }
        catch(error){

            duplicates++;

        }


    }



    return {

        inserted,
        updated,
        duplicates

    };


}









// ===============================================================
// MAIN SCRAPER RUNNER
// ===============================================================


async function runScraper({

    triggeredBy="scheduler",
    io=null

}={}){


    console.log(
        "\n🕷️ ==============================="
    );


    console.log(
        "   GovTrack Node Scraper Started"
    );


    console.log(
        "   Trigger:",
        triggeredBy
    );


    console.log(
        "   Time:",
        new Date()
        .toLocaleString("en-IN")
    );


    console.log(
        "===============================\n"
    );




    const all=[];




    console.log(
        "🔎 Scraping SSC..."
    );


    const ssc =
    await scrapeSsc();



    console.log(
        `   ✅ SSC : ${ssc.length} notices`
    );



    all.push(...ssc);





    const result =
    await saveJobs(all);




    console.log(
        "\n💾 Database Result"
    );


    console.log(result);




    if(
        io &&
        result.inserted>0
    ){


        io.emit(
            "scraperComplete",
            {

                inserted:
                result.inserted,

                time:
                new Date()

            }
        );

    }





    console.log(
        "\n✅ Scraper Completed\n"
    );




    return {


        total:
        all.length,


        database:
        result


    };


}








// ===============================================================
// STATUS UPDATE
// ===============================================================


async function updateStatuses(){


    if(!Job)
        return;



    try{


        const jobs =
        await Job.find({
            isActive:true
        });



        for(const job of jobs){


            if(!job.lastDate)
                continue;



            const diff =
            Math.ceil(
                (
                    new Date(job.lastDate)
                    -
                    new Date()
                )
                /
                86400000
            );



            let status="upcoming";


            if(diff<0)
                status="closed";

            else if(diff===0)
                status="today";

            else if(diff<=7)
                status="closing";



            if(job.status!==status){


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

            }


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
// EXPORTS
// IMPORTANT FOR scheduler.js
// ===============================================================


module.exports = {

    runScraper,

    updateStatuses,

    scrapeSsc

};