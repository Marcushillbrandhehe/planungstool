// Nur Beitrittsmarken an Freunde senden. Plan und Kasse bleiben im geschützten Stadtdokument.
function stShare(plot) {
  const town=stWire();
  return JSON.stringify(town.length?{...plot,town}:plot);
}
