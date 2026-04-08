let currentPage = 1
const itemsPerPage = 5

const loadingDiv = document.getElementById("loading")

async function search() {
  const q = document.getElementById("search").value
  const category = document.getElementById("category").value
  const minPrice = document.getElementById("minPrice").value
  const maxPrice = document.getElementById("maxPrice").value
  const sort = document.getElementById("sort").value

  const url = `https://inventory-project-2-exky.onrender.com/search?q=${q}&category=${category}&minPrice=${minPrice}&maxPrice=${maxPrice}`

  const resultsDiv = document.getElementById("results")

  // Show loading
  loadingDiv.style.display = "block"
  resultsDiv.innerHTML = ""

  try {
    const res = await fetch(url)
    let data = await res.json()

    // Hide loading
    loadingDiv.style.display = "none"

    if (data.length === 0) {
      resultsDiv.innerHTML = `<p class="no-data">No results found</p>`
      return
    }

    // SORTING
    if (sort === "low") {
      data.sort((a, b) => a.price - b.price)
    } else if (sort === "high") {
      data.sort((a, b) => b.price - a.price)
    }

    // PAGINATION
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    const paginatedData = data.slice(start, end)

    paginatedData.forEach(item => {
      const card = document.createElement("div")
      card.className = "card"

      card.innerHTML = `
        <h3>${item.productName}</h3>
        <p>Category: ${item.category}</p>
        <p>Price: ₹${item.price}</p>
        <p>Supplier: ${item.supplier}</p>
      `

      resultsDiv.appendChild(card)
    })

  } catch (error) {
    loadingDiv.style.display = "none"
    resultsDiv.innerHTML = "Error fetching data"
    console.log(error)
  }
}

function nextPage() {
  currentPage++
  search()
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--
    search()
  }
}