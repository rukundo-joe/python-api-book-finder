const form = document.getElementById("search-form");
const queryInput = document.getElementById("query");
const searchTypeSelect = document.getElementById("search-type");
const minYearInput = document.getElementById("min-year");
const sortBySelect = document.getElementById("sort-by");
const submitBtn = document.getElementById("submit-btn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const paginationEl = document.getElementById("pagination");

const ITEMS_PER_PAGE = 6;
let currentResults = [];
let filteredResults = [];
let currentPage = 1;
let isLoading = false;

form.addEventListener("submit", handleSubmit);
sortBySelect.addEventListener("change", handleFilterChange);
minYearInput.addEventListener("change", handleFilterChange);

queryInput.focus();

async function handleSubmit(e) {
  e.preventDefault();
  if (isLoading) return;
  await searchBooks();
}

function handleFilterChange() {
  currentPage = 1;
  applyFiltersAndRender();
}

async function searchBooks() {
  const query = queryInput.value.trim();
  const mode = searchTypeSelect.value;

  if (!query) {
    showStatus("Enter a search term to find books.", "info");
    return;
  }

  setLoading(true);
  showStatus("Searching...", "loading");
  showSkeletons();
  paginationEl.innerHTML = "";

  const params = new URLSearchParams({ q: query, mode });

  try {
    const resp = await fetch(`/api/books?${params.toString()}`);
    const data = await resp.json();

    if (!resp.ok || data.success === false) {
      showStatus(data.message || "Something went wrong.", "error");
      currentResults = [];
      resultsEl.innerHTML = "";
      return;
    }

    if (!data.results || data.results.length === 0) {
      showStatus("No books found. Try a different search.", "info");
      currentResults = [];
      resultsEl.innerHTML = "";
      return;
    }

    currentResults = data.results;
    currentPage = 1;
    applyFiltersAndRender();
  } catch (err) {
    console.error(err);
    showStatus("Unable to connect. Check your connection.", "error");
    currentResults = [];
    resultsEl.innerHTML = "";
  } finally {
    setLoading(false);
  }
}

function applyFiltersAndRender() {
  let books = [...currentResults];

  const minYearValue = minYearInput.value;
  if (minYearValue) {
    const minYear = parseInt(minYearValue, 10);
    if (!Number.isNaN(minYear)) {
      books = books.filter(b => b.year && b.year >= minYear);
    }
  }

  const sortBy = sortBySelect.value;
  if (sortBy === "title") {
    books.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === "year_desc") {
    books.sort((a, b) => (b.year || 0) - (a.year || 0));
  } else if (sortBy === "year_asc") {
    books.sort((a, b) => (a.year || 9999) - (b.year || 9999));
  }

  filteredResults = books;
  showStatus(`${filteredResults.length} results`, "info");
  renderBooks();
  renderPagination();
}

function renderBooks() {
  resultsEl.innerHTML = "";

  if (filteredResults.length === 0) {
    if (currentResults.length > 0) {
      resultsEl.innerHTML = '<p class="empty-state">No books match the current filters.</p>';
    }
    return;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const pageItems = filteredResults.slice(startIndex, endIndex);

  pageItems.forEach(book => {
    const card = createBookCard(book);
    resultsEl.appendChild(card);
  });
}

function createBookCard(book) {
  const card = document.createElement("article");
  card.className = "book-card";

  const title = document.createElement("h3");
  title.className = "book-title";
  title.textContent = book.title;

  const meta = document.createElement("p");
  meta.className = "book-meta";

  const parts = [];
  if (book.author) parts.push(book.author);
  if (book.year) parts.push(book.year);
  if (book.pages) parts.push(`${book.pages} pages`);

  meta.innerHTML = parts.map(p => `<span>${escapeHtml(String(p))}</span>`).join("");

  const link = document.createElement("a");
  link.className = "book-link";
  link.href = `https://openlibrary.org${book.key}`;
  link.target = "_blank";
  link.rel = "noopener";
  link.innerHTML = `View on Open Library <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>`;

  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(link);

  return card;
}

function renderPagination() {
  paginationEl.innerHTML = "";
  
  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  if (totalPages <= 1) return;

  const prevBtn = createNavButton("prev", currentPage === 1);
  paginationEl.appendChild(prevBtn);

  const pageNumbers = getPageNumbers(currentPage, totalPages);
  
  pageNumbers.forEach(item => {
    if (item === "...") {
      const ellipsis = document.createElement("span");
      ellipsis.className = "page-ellipsis";
      ellipsis.textContent = "...";
      paginationEl.appendChild(ellipsis);
    } else {
      const btn = document.createElement("button");
      btn.className = "page-btn" + (item === currentPage ? " active" : "");
      btn.textContent = item;
      btn.onclick = () => goToPage(item);
      paginationEl.appendChild(btn);
    }
  });

  const nextBtn = createNavButton("next", currentPage === totalPages);
  paginationEl.appendChild(nextBtn);

  const info = document.createElement("span");
  info.className = "page-info";
  info.textContent = `Page ${currentPage} of ${totalPages}`;
  paginationEl.appendChild(info);
}

function createNavButton(direction, disabled) {
  const btn = document.createElement("button");
  btn.className = "page-btn";
  btn.disabled = disabled;
  
  if (direction === "prev") {
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`;
    btn.onclick = () => goToPage(currentPage - 1);
  } else {
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`;
    btn.onclick = () => goToPage(currentPage + 1);
  }
  
  return btn;
}

function getPageNumbers(current, total) {
  const pages = [];
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  }
  
  pages.push(1);
  
  if (current > 3) {
    pages.push("...");
  }
  
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  
  if (current < total - 2) {
    pages.push("...");
  }
  
  pages.push(total);
  
  return pages;
}

function goToPage(page) {
  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  
  currentPage = page;
  renderBooks();
  renderPagination();
  
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showSkeletons(count = 6) {
  resultsEl.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton";
    resultsEl.appendChild(skeleton);
  }
}

function showStatus(message, type) {
  if (type === "loading") {
    statusEl.innerHTML = `<span class="spinner"></span>${message}`;
    statusEl.className = "";
  } else {
    statusEl.textContent = message;
    statusEl.className = type === "error" ? "error" : "";
  }
}

function setLoading(loading) {
  isLoading = loading;
  submitBtn.disabled = loading;
  submitBtn.textContent = loading ? "Searching..." : "Search";
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}