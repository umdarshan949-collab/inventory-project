async function search() {
  const q = document.getElementById("search").value
  const category = document.getElementById("category").value
  const minPrice = document.getElementById("minPrice").value
  const maxPrice = document.getElementById("maxPrice").value

  const url = `http://localhost:3000/search?q=${q}&category=${category}&minPrice=${minPrice}&maxPrice=${maxPrice}`

  try {
    const res = await fetch(url)
    const data = await res.json()

    const resultsDiv = document.getElementById("results")
    resultsDiv.innerHTML = ""

    if (data.length === 0) {
      resultsDiv.innerHTML = "<h3>No results found</h3>"
      return
    }

    data.forEach(item => {
      const p = document.createElement("p")
      p.innerText = `${item.productName} | ${item.category} | ₹${item.price}`
      resultsDiv.appendChild(p)
    })

  } catch (err) {
    console.log(err)
  }
}