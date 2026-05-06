const http = require("http");
const fs = require("fs");
const path = require("path");

const port = 3000;
const csvFilePath = path.join(__dirname, "student_college_information.csv");

const fields = [
    "username",
    "email",
    "date",
    "gender",
    "address",
    "college",
    "graduation_type",
    "graduation_year",
    "semester",
    "phone",
    "college_address",
    "description"
];

const headers = [
    "Username",
    "Email",
    "Date of Birth",
    "Gender",
    "Address",
    "College Name",
    "Graduation Type",
    "Graduation Year",
    "Semester",
    "Phone Number",
    "College Address",
    "Description"
];

function escapeCsv(value) {
    return `"${String(value || "").replace(/"/g, '""')}"`;
}

function serveFile(response, fileName, contentType) {
    const filePath = path.join(__dirname, fileName);

    fs.readFile(filePath, function(error, content) {
        if (error) {
            response.writeHead(404, { "Content-Type": "text/plain" });
            response.end("File not found");
            return;
        }

        response.writeHead(200, { "Content-Type": contentType });
        response.end(content);
    });
}

function saveFormData(request, response) {
    let body = "";

    request.on("data", function(chunk) {
        body += chunk;
    });

    request.on("end", function() {
        const formData = JSON.parse(body);
        const csvExists = fs.existsSync(csvFilePath);
        const row = fields.map(function(field) {
            return escapeCsv(formData[field]);
        }).join(",");

        const csvData = csvExists ? `\n${row}` : `${headers.join(",")}\n${row}`;

        fs.appendFile(csvFilePath, csvData, function(error) {
            if (error) {
                response.writeHead(500, { "Content-Type": "application/json" });
                response.end(JSON.stringify({ message: "Data was not saved" }));
                return;
            }

            response.writeHead(200, { "Content-Type": "application/json" });
            response.end(JSON.stringify({ message: "Data saved successfully" }));
        });
    });
}

const server = http.createServer(function(request, response) {
    if (request.method === "POST" && request.url === "/submit-form") {
        saveFormData(request, response);
        return;
    }

    if (request.url === "/" || request.url === "/form_action.html") {
        serveFile(response, "form_action.html", "text/html");
        return;
    }

    if (request.url === "/response.html") {
        serveFile(response, "response.html", "text/html");
        return;
    }

    if (request.url === "/form_action.css") {
        serveFile(response, "form_action.css", "text/css");
        return;
    }

    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Page not found");
});

server.listen(port, function() {
    console.log(`Server running at http://localhost:${port}`);
});
