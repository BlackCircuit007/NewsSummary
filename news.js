// ======================================
// PRESSCLUB NEWS
// ======================================https://ghostnews-o3gn.onrender.com

 const apikey = "pub_91280638adbd44d29938ea34a78b9e64";

const categories = {
    local:{
    label:"Enugu News",
    title:"Enugu News",
    query:"Enugu Nigeria"
},

national:{
    label:"Nigeria",
    title:"Nigeria News",
    query:"Nigeria"
},

international:{
    label:"World",
    title:"World News",
    query:"World"
},

academic:{
    label:"Education",
    title:"Education News",
    query:"Education Nigeria"
},

sports:{
    label:"Sports",
    title:"Sports News",
    query:"Sports Nigeria"
}
};

const url = new URLSearchParams(window.location.search);

const requestedCategory = url.get("category");

const category =
requestedCategory === "custom"
? "custom"
: categories[requestedCategory]
? requestedCategory
: "national";

const customQuery = url.get("query") || "";

const selectedDate =
url.get("date") ||
new Date().toISOString().split("T")[0];

const categoryLabel =
document.getElementById("categoryLabel");

const pageTitle =
document.getElementById("pageTitle");

const articles =
document.getElementById("articles");

const detail =
document.getElementById("articleDetail");

const status =
document.getElementById("statusMessage");

const picker =
document.getElementById("datePicker");

const previous =
document.getElementById("prevDayBtn");

const next =
document.getElementById("nextDayBtn");

let articleList = [];

function formatDate(date){

    return date
        .toISOString()
        .split("T")[0];

}

function parseDate(str){

    return new Date(str);

}

function showStatus(text){

    status.textContent = text;

    status.style.display =
    text
    ? "block"
    : "none";

}
function truncate(text, length = 180){

    if(!text) return "";

    return text.length > length
        ? text.substring(0, length).trim() + "..."
        : text;

}
function updateHeader(){

    if(category==="custom"){

        categoryLabel.textContent="Search";

        pageTitle.textContent=
        `"${customQuery}"`;

        return;

    }

    categoryLabel.textContent=
    categories[category].label;

    pageTitle.textContent=
    categories[category].title;

}

async function fetchNews(query,date){

    const api = new URL(
        "https://newsdata.io/api/1/latest"
    );


    api.searchParams.set(
        "apikey",
        apikey
    );


    api.searchParams.set(
        "q",
        query
    );


    api.searchParams.set(
        "country",
        "ng"
    );


    api.searchParams.set(
        "language",
        "en"
    );


api.searchParams.set(
    "size",
    "10"
);


    console.log("REQUEST:", api.toString());


    const response = await fetch(api);


    const json = await response.json();


    console.log("RESPONSE:", json);


    if(json.status !== "success"){

        throw new Error(
            json.message || "News loading failed"
        );

    }


    return json.results;

}
function normalize(item){

    return {

        id:item.article_id,

        title:item.title || "No title",

        author:
        item.creator?.[0] ||
        "Unknown Author",


summary:
truncate(
    item.description ||
    item.content ||
    "No summary available."
),

content:
item.content ||
item.description ||
"Click 'Read Original Article' for the complete story.",


        image:
        item.image_url || "",


        url:
        item.link,


        date:
        new Date(item.pubDate)
        .toLocaleDateString(),


        publishedAt:
        new Date(item.pubDate)

    };

}

async function loadNews(){

    articles.innerHTML =
    "<h3>Loading...</h3>";

    detail.innerHTML="";

    showStatus("");

    const query =
    customQuery ||
    categories[category].query;

    console.log(query);

    try{

        const results =
await fetchNews(
    query,
    selectedDate
);

        articleList =
        results.map(normalize);

        if(articleList.length===0){

            articles.innerHTML=
            "<h2>No news found.</h2>";

            return;

        }

        renderArticles();

    }

    catch(error){

        console.error(error);

        showStatus(error.message);

    }

}

function renderArticles(){

    articles.innerHTML = "";

    articleList.forEach(article => {

        const card = document.createElement("article");

        card.className = "article-card";

        card.innerHTML = `

            ${article.image ? `
                <img
                    src="${article.image}"
                    class="article-image"
                    alt="${article.title}"
                    loading="lazy">
            ` : ""}

            <div class="article-meta">
                <span>${article.date}</span>
                <span>${article.author}</span>
            </div>

            <h3>${article.title}</h3>

            <p>${article.summary}</p>

            <div class="article-actions">

                <button
                    class="btn primary read-btn"
                    data-id="${article.id}">
                    Read Article
                </button>

                <button
                    class="btn secondary pdf-btn"
                    data-id="${article.id}">
                    PDF
                </button>

                <button
                    class="btn secondary doc-btn"
                    data-id="${article.id}">
                    DOCX
                </button>

            </div>

        `;

        articles.appendChild(card);

    });

}

function getArticle(id){

    return articleList.find(a=>a.id===id);

}

function showArticle(id){

    const article=getArticle(id);

    if(!article) return;

    detail.innerHTML=`

        <h2>${article.title}</h2>

        <div class="detail-meta">

            <span>${article.author}</span>

            <span>${article.date}</span>

        </div>

        ${
            article.image
            ?
            `<img
                src="${article.image}"
                class="detail-image">`
            :
            ""
        }

        <p>

        ${article.content}

        </p>

        <br>

        <a
        href="${article.url}"
        target="_blank"
        class="btn primary">

        Read Original Article

        </a>

    `;

    detail.classList.add("visible");

    detail.scrollIntoView({

        behavior:"smooth"

    });

}

function downloadPDF(article){

    if(!window.jspdf){

        alert("jsPDF missing");

        return;

    }

    const {jsPDF}=window.jspdf;

    const pdf=new jsPDF();

    pdf.setFontSize(18);

    pdf.text(article.title,20,20);

    pdf.setFontSize(11);

    pdf.text(article.author,20,35);

    pdf.text(article.date,20,45);

    const lines=

    pdf.splitTextToSize(

        article.content,

        170

    );

    pdf.text(lines,20,60);

    pdf.save(

        article.title+".pdf"

    );

}

async function downloadDOC(article){

    const {

        Document,

        Paragraph,

        Packer,

        HeadingLevel

    }=docx;

    const document=

    new Document({

        sections:[{

            children:[

                new Paragraph({

                    text:article.title,

                    heading:

                    HeadingLevel.TITLE

                }),

                new Paragraph({

                    text:article.author

                }),

                new Paragraph({

                    text:article.date

                }),

                new Paragraph({

                    text:article.content

                })

            ]

        }]

    });

    const blob=

    await Packer.toBlob(document);

    const link=

    document.createElement("a");

    link.href=

    URL.createObjectURL(blob);

    link.download=

    article.title+".docx";

    link.click();

}

articles.addEventListener("click",(e)=>{

    const read=e.target.closest(".read-btn");

    const pdf=e.target.closest(".pdf-btn");

    const doc=e.target.closest(".doc-btn");

    if(read){

        showArticle(read.dataset.id);

    }

    if(pdf){

        downloadPDF(

            getArticle(

                pdf.dataset.id

            )

        );

    }

    if(doc){

        downloadDOC(

            getArticle(

                doc.dataset.id

            )

        );

    }

});

previous.onclick=()=>{

    const d=new Date(selectedDate);

    d.setDate(d.getDate()-1);

    location.href=

    `news.html?category=${category}&query=${customQuery}&date=${formatDate(d)}`;

};

next.onclick=()=>{

    const d=new Date(selectedDate);

    d.setDate(d.getDate()+1);

    location.href=

    `news.html?category=${category}&query=${customQuery}&date=${formatDate(d)}`;

};

picker.value=selectedDate;

picker.onchange=e=>{

    location.href=

    `news.html?category=${category}&query=${customQuery}&date=${e.target.value}`;

};

updateHeader();

loadNews();