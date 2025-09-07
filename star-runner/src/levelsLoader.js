
export async function loadLevels(){
  // Try to fetch an external levels.json (works when served via http). If it fails, fallback to inline JSON in index.html
  try{
    const res = await fetch('./levels.json', {cache:'no-store'});
    if(res.ok){
      const json = await res.json();
      return json.levels;
    }
    throw new Error('levels.json not found');
  }catch(e){
    const el = document.getElementById('levels');
    if(!el) throw e;
    try{
      const json = JSON.parse(el.textContent);
      return json.levels;
    }catch(err){
      throw new Error('Failed to parse embedded levels JSON');
    }
  }
}
