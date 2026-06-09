chrome.runtime.onMessage.addListener((message) => {

    if (message.type === "REMOVE_WARNING") {
        ["phishing-panel", "phishing-toggle-btn", "phishing-warning", "historial-panel"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.remove();
        });
        return;
    }

    if (message.type === "SHOW_WARNING") {

        if (document.getElementById("phishing-panel")) return;

        const esPhishing = message.prediction === 1;
        const probabilidad = (message.probability * 100).toFixed(2);
        const palabras = message.palabras_sospechosas || [];
        const asunto = message.asunto || "Sin asunto";
        const razon = message.razon || null;

        const PANEL_WIDTH = 340;
        const HISTORIAL_WIDTH = 360;

        if (esPhishing) {
            if (!document.getElementById("phishing-warning")) {
                const warning = document.createElement("div");
                warning.id = "phishing-warning";
                warning.innerText = `⚠ Posible Phishing (Riesgo ${probabilidad}%)`;
                warning.style.cssText = `
                    background-color: #b91b1b;
                    color: white;
                    padding: 10px;
                    font-weight: bold;
                    text-align: center;
                    z-index: 9999;
                    width: 100%;
                `;
                document.body.prepend(warning);
            }
        }

        const toggleBtn = document.createElement("div");
        toggleBtn.id = "phishing-toggle-btn";
        toggleBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;        toggleBtn.style.cssText = `
            position: fixed;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            background-color: ${esPhishing ? "#b91b1b" : "#1a7a3f"};
            color: white;
            padding: 12px 8px;
            cursor: pointer;
            z-index: 10001;
            border-radius: 8px 0 0 8px;
            font-size: 20px;
            box-shadow: -2px 2px 6px rgba(0,0,0,0.3);
            transition: right 0.3s ease;
        `;
        document.body.appendChild(toggleBtn);

        const panel = document.createElement("div");
        panel.id = "phishing-panel";
        panel.style.cssText = `
            position: fixed;
            right: -${PANEL_WIDTH + 20}px;
            top: 0;
            width: ${PANEL_WIDTH}px;
            height: 100%;
            background: #1e1e1e;
            color: white;
            z-index: 9999;
            padding: 20px;
            overflow-y: auto;
            box-shadow: -4px 0 12px rgba(0,0,0,0.4);
            transition: right 0.3s ease;
            font-family: Arial, sans-serif;
            box-sizing: border-box;
        `;

        const tips = esPhishing ? [
            "🏦 Los bancos nunca piden datos personales por correo.",
            "🔗 No hagas clic en enlaces sospechosos.",
            "📎 No descargues archivos adjuntos de remitentes desconocidos.",
            "🔑 Nunca compartas tu contraseña por correo.",
            "📞 Si dudas, llama directamente a la entidad."
        ] : [
            "✅ Este correo parece seguro.",
            "👁 Aun así, mantén precaución con enlaces y adjuntos.",
            "🔒 Nunca compartas contraseñas por correo."
        ];

        panel.innerHTML = `
            <h3 style="margin-top:0; color:${esPhishing ? '#ff6b6b' : '#6bffb8'}">
                ${esPhishing ? "⚠ Posible Phishing" : "✅ Correo Seguro"}
            </h3>

            <p style="font-size:14px; color:#ccc;">
                Nivel de riesgo: <strong style="color:${esPhishing ? '#ff6b6b' : '#6bffb8'}">${probabilidad}%</strong>
            </p>

            ${palabras.length > 0 ? `
            <div style="margin-bottom:16px;">
                <p style="font-size:13px; font-weight:bold; color:#ffcc00;">🚨 Palabras sospechosas detectadas:</p>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                    ${palabras.map(p => `
                        <span style="background:#b91b1b; padding:3px 8px; border-radius:12px; font-size:12px;">${p}</span>
                    `).join("")}
                </div>
            </div>` : ""}

            <div style="margin-bottom:16px;">
                <p style="font-size:13px; font-weight:bold; color:#ffcc00;">💡 Tips de seguridad:</p>
                ${tips.map(t => `<p style="font-size:12px; color:#ccc; margin:4px 0;">• ${t}</p>`).join("")}
            </div>

            <div style="margin-bottom:16px;">
                <p style="font-size:13px; font-weight:bold; color:#ffcc00;">📝 ¿Es correcto este análisis?</p>
                <div style="display:flex; gap:8px; margin-top:6px;">
                    <button id="feedback-yes" style="
                        flex:1; padding:8px; background:#1a7a3f; color:white;
                        border:none; border-radius:6px; cursor:pointer; font-size:12px;">
                        👍 Sí, es correcto
                    </button>
                    <button id="feedback-no" style="
                        flex:1; padding:8px; background:#7a1a1a; color:white;
                        border:none; border-radius:6px; cursor:pointer; font-size:12px;">
                        👎 No, es incorrecto
                    </button>
                </div>
                <p id="feedback-msg" style="font-size:12px; color:#aaa; margin-top:6px; display:none;">
                    ¡Gracias por tu feedback!
                </p>
            </div>

            ${esPhishing && razon ? `
            <div style="margin-bottom:16px;">
                <p style="font-size:13px; font-weight:bold; color:#ffcc00;">🧠 ¿Por qué es phishing?</p>
                <p style="font-size:12px; color:#ccc; line-height:1.5;">${razon}</p>
            </div>` : ""}

            <button id="ver-historial" style="
                width:100%; padding:8px; background:#2a2a6e; color:white;
                border:none; border-radius:6px; cursor:pointer; font-size:12px; margin-bottom:8px;">
                📋 Ver historial de correos
            </button>
        `;

        document.body.appendChild(panel);

        const SVG_LUPA = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
        const SVG_FLECHA = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

        function actualizarBoton(estado) {
            if (estado === 'cerrado') {
                toggleBtn.innerHTML = SVG_LUPA;
                toggleBtn.style.right = "0px";
            } else if (estado === 'panel') {
                toggleBtn.innerHTML = SVG_FLECHA;
                toggleBtn.style.right = `${PANEL_WIDTH}px`;
            } else if (estado === 'historial') {
                toggleBtn.innerHTML = SVG_FLECHA;
                toggleBtn.style.right = `${PANEL_WIDTH + HISTORIAL_WIDTH}px`;
            }
        }

        toggleBtn.addEventListener("click", () => {
            const historialPanel = document.getElementById("historial-panel");
            const panelAbierto = panel.style.right === "0px";

            if (historialPanel) {
                historialPanel.style.right = `-${HISTORIAL_WIDTH + 20}px`;
                setTimeout(() => actualizarBoton('panel'), 150);
                setTimeout(() => historialPanel.remove(), 310);
            } else if (panelAbierto) {
                panel.style.right = `-${PANEL_WIDTH + 20}px`;
                actualizarBoton('cerrado');
            } else {
                panel.style.right = "0px";
                actualizarBoton('panel');
            }
        });

        panel.querySelector("#ver-historial").addEventListener("click", () => {
            chrome.storage.local.get(["historial"], (result) => {
                const historial = result.historial || [];

                let existente = document.getElementById("historial-panel");
                if (existente) existente.remove();

                const historialPanel = document.createElement("div");
                historialPanel.id = "historial-panel";
                historialPanel.style.cssText = `
                    position: fixed;
                    right: -${HISTORIAL_WIDTH + 20}px;
                    top: 0;
                    width: ${HISTORIAL_WIDTH}px;
                    height: 100%;
                    background: #121212;
                    color: white;
                    z-index: 9998;
                    padding: 20px;
                    overflow-y: auto;
                    box-shadow: -4px 0 12px rgba(0,0,0,0.4);
                    font-family: Arial, sans-serif;
                    box-sizing: border-box;
                    transition: right 0.3s ease;
                `;

                const renderEntradas = (lista) => {
                    return lista.map(entry => {
                        const div = document.createElement("div");
                        div.id = `entry-${entry.id}`;
                        div.style.cssText = `
                            background:#1e1e1e; border-radius:8px; padding:12px;
                            margin-bottom:10px; border-left:4px solid ${entry.clasificacion === 'Phishing' ? '#b91b1b' : '#1a7a3f'};
                        `;
                        div.innerHTML = `
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <span style="font-size:13px; font-weight:bold; color:${entry.clasificacion === 'Phishing' ? '#ff6b6b' : '#6bffb8'};">
                                    ${entry.clasificacion === 'Phishing' ? '⚠' : '✅'} ${entry.clasificacion}
                                </span>
                                <button class="borrar-entrada" data-id="${entry.id}" style="
                                    background:transparent; color:#aaa; border:none;
                                    cursor:pointer; font-size:14px;">✕</button>
                            </div>
                            <p style="font-size:11px; color:#aaa; margin:4px 0;">📅 ${entry.fecha}</p>
                            <p style="font-size:12px; color:#ccc; margin:4px 0;">
                                📧 <em>${entry.asunto || "Sin asunto"}</em>
                            </p>
                            <p style="font-size:12px; color:#ccc; margin:4px 0;">
                                Riesgo: <strong style="color:${entry.clasificacion === 'Phishing' ? '#ff6b6b' : '#6bffb8'};">${entry.riesgo}%</strong>
                            </p>
                            ${entry.palabras.length > 0 ? `
                            <div style="margin-top:6px;">
                                <p style="font-size:11px; color:#ffcc00; margin:4px 0;">🚨 Palabras sospechosas:</p>
                                <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">
                                    ${entry.palabras.map(p => `
                                        <span style="background:#b91b1b; padding:2px 6px; border-radius:10px; font-size:10px;">${p}</span>
                                    `).join("")}
                                </div>
                            </div>` : ""}
                        `;
                        return div;
                    });
                };

                const header = document.createElement("div");
                header.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                        <h3 style="margin:0; color:#ffffff;">📋 Historial</h3>
                        <button id="borrar-todo" style="
                            background:#7a1a1a; color:white; border:none;
                            border-radius:6px; padding:6px 10px; cursor:pointer; font-size:11px;">
                            🗑 Borrar todo
                        </button>
                    </div>
                `;

                const listaContainer = document.createElement("div");
                listaContainer.id = "historial-lista";

                if (historial.length === 0) {
                    listaContainer.innerHTML = `<p style="color:#aaa; font-size:13px;">No hay correos analizados aún.</p>`;
                } else {
                    renderEntradas(historial).forEach(el => listaContainer.appendChild(el));
                }

                const cerrarBtn = document.createElement("button");
                cerrarBtn.id = "cerrar-historial";
                cerrarBtn.innerText = "Cerrar historial";
                cerrarBtn.style.cssText = `
                    width:100%; padding:8px; background:#333; color:#aaa;
                    border:none; border-radius:6px; cursor:pointer; font-size:12px; margin-top:8px;
                `;

                historialPanel.appendChild(header);
                historialPanel.appendChild(listaContainer);
                historialPanel.appendChild(cerrarBtn);
                document.body.appendChild(historialPanel);

                // Disparar animación de apertura
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        historialPanel.style.right = `${PANEL_WIDTH}px`;
                    });
                });
                setTimeout(() => actualizarBoton('historial'), 45);

                listaContainer.addEventListener("click", (e) => {
                    const btn = e.target.closest(".borrar-entrada");
                    if (!btn) return;
                    const id = parseInt(btn.dataset.id);
                    const entryEl = document.getElementById(`entry-${id}`);
                    if (entryEl) entryEl.remove();
                    chrome.storage.local.get(["historial"], (r) => {
                        const nuevo = (r.historial || []).filter(e => e.id !== id);
                        chrome.storage.local.set({ historial: nuevo });
                    });
                });

                cerrarBtn.addEventListener("click", () => {
                    historialPanel.style.right = `-${HISTORIAL_WIDTH + 20}px`;
                    setTimeout(() => actualizarBoton('panel'), 150);
                    setTimeout(() => historialPanel.remove(), 310);
                });

                header.querySelector("#borrar-todo").addEventListener("click", () => {
                    chrome.storage.local.set({ historial: [] });
                    historialPanel.style.right = `-${HISTORIAL_WIDTH + 20}px`;
                    actualizarBoton('panel');
                    setTimeout(() => historialPanel.remove(), 310);
                });
            });
        });

        panel.querySelector("#feedback-yes").addEventListener("click", () => {
            panel.querySelector("#feedback-msg").style.display = "block";
            panel.querySelector("#feedback-yes").disabled = true;
            panel.querySelector("#feedback-no").disabled = true;
        });

        panel.querySelector("#feedback-no").addEventListener("click", () => {
            panel.querySelector("#feedback-msg").style.display = "block";
            panel.querySelector("#feedback-yes").disabled = true;
            panel.querySelector("#feedback-no").disabled = true;
        });
    }

    if (message.type === "GET_EMAIL_CONTENT") {
        const emailBodyElement = document.querySelector("div.a3s");
        const subjectElement = document.querySelector("h2.hP");

        if (!emailBodyElement) {
            console.log("No se encontró el cuerpo del correo");
            return;
        }

        const body = emailBodyElement.innerText;
        const subject = subjectElement ? subjectElement.innerText : "";
        const fullText = subject + " " + body;

        chrome.runtime.sendMessage({
            type: "EMAIL_CONTENT",
            body: fullText,
            subject: subject
        });
    }
});