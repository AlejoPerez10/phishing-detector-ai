document.getElementById("analyzeBtn").addEventListener("click", async () => {

    //Pedir token a Google
    chrome.runtime.sendMessage({ type: "GET_TOKEN" }, async function(response) {

        if (!response || !response.token) {
            console.error("No se obtuvo token");
            return;
        }

        console.log("Token:", response.token);

        const text = document.getElementById("emailText").value;
        
        const data = await apiResponse.json();

        if (data.prediction === 1) {
            document.getElementById("result").innerText =
                "Most Probably Phishing (Probability: " + data.probability.toFixed(2) + ")";
        } else {
            document.getElementById("result").innerText =
                "Most Probably Safe (Probability: " + data.probability.toFixed(2) + ")";
        }
    });

});