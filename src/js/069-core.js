/* ===================== FASTER TO THE BIG JETS: ratings follow the story ===================== */
try{
  RATINGS.JET.req = {after:['PPL'], hours:4};   /* about two side jobs for Mari after chapter 4, so the jet feels earned */
  Object.defineProperty(RATINGS.JET,'unlocks',{configurable:true, get(){ const st=S.st; const d=(st&&st.story&&st.story.done)||{}; return `Business jets: the Vision Jet and the Citation CJ4.${!d.CR4?'':(st.ratings&&st.ratings.JET)?' Castillo paid for it.':' Castillo is paying.'}`; }});
  RATINGS.JET.tasks = [`Climb to FL250 or above`,`Descent planned early, arrival at the right speed`,`Approach at Vref ±5 kt and a landing in the touchdown zone`];
  RATINGS.ATP.req = {after:['JET'], hours:6};
  RATINGS.ATP.unlocks = `Airliners and heavy freighters: 737, A320, A321, A330 and the 747-8.`;
  RATINGS.ATP.tasks = [`Departure briefing and a clean takeoff`,`Autopilot and FMS from climb to the approach`,`A stabilized ILS and a landing in the touchdown zone`];
}catch(_){}

