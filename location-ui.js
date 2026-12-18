const get=s=>document.querySelector(s), msg=get("#msg"), results=get("#results");
async function run(detect){
  results.replaceChildren();
  msg.textContent=detect?"Checking Windows location…":"Searching…";
  const buttons=document.querySelectorAll("button,input");
  buttons.forEach(b=>b.disabled=true);
  try {
    const labels=await (detect?weather.locate():weather.search(get("input").value));
    if(labels===null)return;
    msg.textContent=labels.length?"Select your city":detect?"Windows location unavailable. Please enter your city.":"No matches. Try a nearby city.";
    labels.forEach((text,i)=>{
      const b=document.createElement("button");
      b.textContent=text;
      b.onclick=()=>weather.choose(i);
      results.append(b);
    });
  }catch{msg.textContent="Search unavailable. Try again or use the offline sky.";}
  finally{buttons.forEach(b=>b.disabled=false);get("input").focus();}
}
get("#detect").onclick=()=>run(true);
get("form").onsubmit=e=>{e.preventDefault();run(false)};
get("#offline").onclick=()=>weather.offline();
