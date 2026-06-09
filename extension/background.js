const CLIENT_ID = "970788787803-ie8daf6fvaqqejo6c3g80t0r6ja5c69s.apps.googleusercontent.com";
const REDIRECT_URI = `https://${chrome.runtime.id}.chromiumapp.org/`;

let accessToken = null;
let lastProcessed = "";

// URL de mi API en Hugging Face
const API_URL = "https://alejoperez10-model-svm-phishing.hf.space/predict";

// OAuth
chrome.action.onClicked.addListener(() => {
    const authUrl =
        "https://accounts.google.com/o/oauth2/v2/auth" +
        "?client_id=" + CLIENT_ID +
        "&response_type=token" +
        "&redirect_uri=" + encodeURIComponent(REDIRECT_URI) +
        "&scope=" + encodeURIComponent("https://www.googleapis.com/auth/gmail.readonly");

    chrome.identity.launchWebAuthFlow(
        { url: authUrl, interactive: true },
        function (redirectUrl) {
            if (chrome.runtime.lastError) {
                console.error(chrome.runtime.lastError.message);
                return;
            }
            accessToken = new URL(redirectUrl).hash
                .match(/access_token=([^&]+)/)[1];

            console.log("TOKEN GUARDADO:", accessToken);
        }
    );
});

// Detectar cuando el usuario abre Gmail
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" &&
        tab.url &&
        tab.url.includes("mail.google.com")) {

        console.log("Gmail detectado");

        // Inyectar content.js
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ["content.js"]
        }, () => {
            // Quitar alerta anterior al cambiar de vista
            chrome.tabs.sendMessage(tabId, {
                type: "REMOVE_WARNING"
            });

            // Reiniciar control para permitir reprocesar el mismo correo
            lastProcessed = "";

            // Pedir contenido del correo
            chrome.tabs.sendMessage(tabId, {
                type: "GET_EMAIL_CONTENT"
            });
        });
    }
});

// Guardar el historial de correos revisados
function guardarEnHistorial(prediction, probability, palabras, subject) {
    chrome.storage.local.get(["historial"], (result) => {
        const historial = result.historial || [];

        const entrada = {
            id: Date.now(),
            fecha: new Date().toLocaleString("es-CO"),
            clasificacion: prediction === 1 ? "Phishing" : "Seguro",
            riesgo: (probability * 100).toFixed(2),
            palabras: palabras || [],
            asunto: subject
        };

        historial.unshift(entrada);
        if (historial.length > 50) historial.pop();
        chrome.storage.local.set({ historial });
    });
}

// Recibir contenido del correo y enviar a la IA
chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.type === "EMAIL_CONTENT") {
        const body = message.body;
        const subject = message.subject || "Sin asunto";

        if (!body || body === lastProcessed) return;
        lastProcessed = body;

        console.log("Enviando a BERT en Hugging Face...");

        fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: body })
        })
        .then(res => res.json())
        .then(result => {
            console.log("PREDICCIÓN RECIBIDA:", result);

            guardarEnHistorial(result.prediction, result.probability, result.palabras_sospechosas, subject);

            chrome.tabs.sendMessage(sender.tab.id, {
                type: "SHOW_WARNING",
                prediction: result.prediction,
                probability: result.probability,
                palabras_sospechosas: result.palabras_sospechosas || [],
                razon: result.razon || null,
                asunto: subject
            });
        })
        .catch(err => console.error("Error conectando con la API:", err));
    }
});