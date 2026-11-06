'use strict';

// Expected production preload contract: fixed effects plus the current scene.
// Pending human identities must never borrow another person's spoken recording.
async function sceneAudioSources(page){
 return page.evaluate(()=>{
  const greetings=PixelNPCGreetings;
  const forNPC=npc=>{
   const profile=greetings.profiles[greetings.profileFor(npc)];
   if(profile?.mediaStatus==='pending'){
    const person=PixelNPCIdentities.profile(npc);
    return person?.aliases.includes('town-curios')?greetings.profiles['curios-merchant'].sources:[];
   }
   return profile?.sources||[];
  };
  const sources=Object.entries(PixelAudioManifest.sounds).flatMap(([type,sound])=>type==='npc_open'?forNPC(null):sound.sources);
  const world=PixelWorld.getSnapshot();
  if(world.active)for(const npc of PixelLife.npcs(world.mapId))sources.push(...forNPC(npc));
  return [...new Set(sources)].sort();
 });
}

module.exports={sceneAudioSources};
