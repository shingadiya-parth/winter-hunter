fetch('https://api.pinterest.com/v5/boards', {
  headers: { Authorization: `Bearer ${process.env.PINTEREST_ACCESS_TOKEN}` }
})
  .then(r => r.json())
  .then(d => console.log(JSON.stringify(d.items?.map(b => ({ name: b.name, id: b.id })), null, 2)));
