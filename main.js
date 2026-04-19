// Variable de entorno
const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
// URL base filtrando Tecnología y Ciencia en español
const API_URL = `https://newsdata.io/api/1/news?apikey=${API_KEY}&category=technology,science&language=es`;

let globalArticles = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchNews();
    document.getElementById("downloadBtn").addEventListener("click", downloadTop10TXT);
});

async function fetchNews() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            globalArticles = data.results;
            renderCards(globalArticles);
        } else {
            document.getElementById("news-container").innerHTML = `<p class="text-center text-warning">No se encontraron noticias.</p>`;
        }
    } catch (error) {
        console.error("Error al obtener noticias:", error);
        document.getElementById("news-container").innerHTML = `<p class="text-center text-danger">Error de conexión con la API.</p>`;
    } finally {
        document.getElementById("loader").style.display = "none";
    }
}

function renderCards(articles) {
    const container = document.getElementById("news-container");
    container.innerHTML = "";

    articles.forEach(article => {
        // Imagen original o Default
        const imageUrl = article.image_url ? article.image_url : "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=800&auto=format&fit=crop";
        const date = new Date(article.pubDate).toLocaleDateString("es-ES");

        const card = `
            <div class="col-md-6 col-lg-4">
                <div class="card news-card d-flex flex-column">
                    <img src="${imageUrl}" class="card-img-top" alt="News Image">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${article.title}</h5>
                        <p class="mb-2">
                            <span class="source-badge"><i class="fa-solid fa-satellite-dish"></i> ${article.source_id}</span>
                            <span class="text-muted ms-2"><i class="fa-regular fa-calendar-days"></i> ${date}</span>
                        </p>
                        <p class="card-text flex-grow-1">${article.description ? article.description.substring(0, 100) + '...' : 'Sin descripción disponible.'}</p>
                        <a href="${article.link}" target="_blank" class="btn btn-outline-warning mt-auto">
                            <i class="fa-solid fa-link"></i> Leer más
                        </a>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

function downloadTop10TXT() {
    if (globalArticles.length === 0) {
        alert("Aún no hay noticias cargadas.");
        return;
    }

    // Tomar solo el Top 10
    const top10 = globalArticles.slice(0, 10);
    let txtContent = "=================================================\n";
    txtContent += "   TOP 10 NOTICIAS DE TECNOLOGÍA Y CIENCIA 🚀🧬   \n";
    txtContent += "=================================================\n\n";

    top10.forEach((article, index) => {
        const title = article.title || "Título no disponible";
        const desc = article.description || "Esta noticia presenta un avance significativo que actualmente está impactando a los sectores de tecnología y ciencia. Se reportan nuevas implementaciones que cambiarán el panorama actual.";
        
        // Simulación de dos párrafos: Contexto y Características
        const midPoint = Math.floor(desc.length / 2);
        const contextText = desc.substring(0, midPoint).trim();
        const featuresText = desc.substring(midPoint).trim();

        txtContent += `[Noticia ${index + 1}] - ${title}\n`;
        txtContent += `-------------------------------------------------\n`;
        txtContent += `CONTEXTO: La presente noticia publicada por ${article.source_id} establece un precedente importante. ${contextText}...\n\n`;
        txtContent += `CARACTERÍSTICAS RELEVANTES: En cuanto a los detalles específicos y técnicos que hacen de esto algo fundamental para leer, destaca que ...${featuresText}\n\n`;
        txtContent += `🔗 Enlace original: ${article.link}\n`;
        txtContent += `=================================================\n\n`;
    });

    // Crear y descargar el archivo Blob
    const blob = new Blob([txtContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Top_10_Tech_Science_News.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}