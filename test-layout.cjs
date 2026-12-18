const assert=require("node:assert/strict");
const {plan,localPoints}=require("./displays");
function display(id,x,y,width,height,scaleFactor=1){
 const bounds={x:x/scaleFactor,y:y/scaleFactor,width:width/scaleFactor,height:height/scaleFactor};
 return {id,rect:{x,y,width,height},bounds,workArea:{...bounds,height:bounds.height-48},scaleFactor};
}
const p=display(1,0,0,2560,1440,1.25),r=display(2,2560,-335,1080,1920),
 l=display(3,-3840,0,3840,2160,2),t=display(4,0,-1080,1920,1080),b=display(5,0,1440,1600,900);
const pair=plan([r,p],1);
assert.equal(pair.length,1);
assert.deepEqual(pair[0].layout,{x:0,y:0,width:2048,height:1152,px:2560,py:1440,full:3640,top:335,bottom:1585});
assert.equal(plan([p,r],1,"separate").length,2);
assert.equal(plan([p,r],1,"primary").length,1);
assert.equal(plan([p,r,t],1).length,3);
assert.equal(plan([p,l,t,b],1).length,4);
assert.deepEqual(localPoints(plan([p,l],1)[1],[[-3600,240,1],[0,40,2]]),[[240,240,1]]);
assert.equal(plan([p],1)[0].layout.full,2560);
assert.equal(plan([p,display(6,2560,200,900,1440)],1).length,2);
const {place}=require("./location");
assert.throws(()=>place("bad",91,0));
assert.equal(place("test",12.3456,2).lat,12.35);
console.log("PASS display planning, coordinate mapping and location validation");
