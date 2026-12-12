/* ===================== FASTER TO THE BIG JETS: ratings follow the story ===================== */
try{
  /* the ladder follows real-world licensing (hours are compressed for the game):
     instrument, commercial and multi-engine each build on the private license; a jet type rating needs the instrument rating
     (jets cruise in the flight levels, which is IFR-only airspace); the airline transport license needs commercial, instrument and multi-engine */
  RATINGS.IR.req   = {after:['PPL'], hours:3};
  RATINGS.COMM.req = {after:['PPL'], hours:8};
  RATINGS.ME.req   = {after:['PPL'], hours:8};
  RATINGS.JET.req  = {after:['IR'], hours:5};   /* about two side jobs after chapter 4, so the jet feels earned */
  Object.defineProperty(RATINGS.JET,'unlocks',{configurable:true, get(){ const st=S.st; const d=(st&&st.story&&st.story.done)||{}; return `Business jets: the Vision Jet and the Citation CJ4.${!d.CR4?'':(st.ratings&&st.ratings.JET)?' Castillo paid for it.':(st.jetPaid||!d.CRB)?' Castillo is paying.':''}`; }});
  RATINGS.JET.tasks = [`Climb to FL250 or above`,`Descent planned early, arrival at the right speed`,`Approach at Vref ±5 kt and a landing in the touchdown zone`];
  RATINGS.ATP.req = {after:['COMM','IR','ME'], hours:15};
  RATINGS.ATP.unlocks = `Airliners and heavy freighters: 737, A320, A321, A330 and the 747-8.`;
  RATINGS.ATP.tasks = [`Departure briefing and a clean takeoff`,`Autopilot and FMS from climb to the approach`,`A stabilized ILS and a landing in the touchdown zone`];
}catch(_){}

