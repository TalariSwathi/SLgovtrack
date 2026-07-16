const axios = require("axios");


async function scrapeSSC() {

    console.log("Scraping SSC Notices API...");


    try {

        const url =
        "https://ssc.gov.in/api/general-website/portal/notice-boards?page=1&limit=20&contentType=notice-boards&key=createdAt&order=DESC&isAttachment=true&language=english&attributes=id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt";


        const response = await axios.get(
            url,
            {
                headers: {
                    "User-Agent": "Mozilla/5.0"
                },
                timeout: 30000
            }
        );


        const data = response.data?.data || [];


        const notices = data.map(item => {


            let pdfUrl = "";


            if (
                item.attachments &&
                item.attachments.length > 0 &&
                item.attachments[0].path
            ) {

                pdfUrl =
                "https://ssc.gov.in/" +
                item.attachments[0].path
                .replace(/\\/g, "/");

            }


            return {

                scrapeId: item.id,

                title: item.headline
                    ? item.headline.replace(/\s+/g, " ").trim()
                    : "SSC Notification",

                organization: "SSC",

                category: "Government Exam",

                examId: item.examId || null,

                startDate: item.startDate || null,

                endDate: item.endDate || null,

                createdAt: item.createdAt || null,

                url: pdfUrl,

                source: "ssc.gov.in"

            };

        });



        console.log(
            "SSC Notices Found:",
            notices.length
        );


        console.log(
            JSON.stringify(
                notices,
                null,
                2
            )
        );


        return notices;


    } 
    catch(error) {


        console.log(
            "SSC API Error:",
            error.message
        );


        return [];

    }

}


module.exports = scrapeSSC;


// Run directly for testing
if (require.main === module) {
    scrapeSSC();
}