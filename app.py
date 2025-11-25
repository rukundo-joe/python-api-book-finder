from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

OPENLIBRARY_SEARCH_URL = "https://openlibrary.org/search.json"


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/books")
def api_books():
    query = request.args.get("q", "").strip()
    mode = request.args.get("mode", "title")  # "title" or "subject"

    if not query:
        return jsonify({"success": False, "message": "Missing search query."}), 400

    params = {"limit": 30}
    if mode == "subject":
        params["subject"] = query
    else:
        params["title"] = query

    try:
        resp = requests.get(OPENLIBRARY_SEARCH_URL, params=params, timeout=5)
        resp.raise_for_status()
        data = resp.json()
    except requests.exceptions.RequestException:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Book service is currently unavailable. Please try again later.",
                }
            ),
            502,
        )

    docs = data.get("docs", [])
    results = []
    for doc in docs:
        results.append(
            {
                "title": doc.get("title") or "Untitled",
                "author": (doc.get("author_name") or ["Unknown author"])[0],
                "year": doc.get("first_publish_year"),
                "pages": doc.get("number_of_pages_median"),
                "key": doc.get("key"),
            }
        )

    if not results:
        return jsonify(
            {
                "success": True,
                "results": [],
                "message": "No books found for this query.",
            }
        )

    return jsonify({"success": True, "results": results})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5500, debug=True)
