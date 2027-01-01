import test from 'node:test'
import assert from 'node:assert/strict'
import '../lecteur/defilement.js'

const {lignes,hauteur}=globalThis.Defilement
test('la trajectoire suit le milieu des lignes à vitesse régulière',()=>{
  const l=lignes(Array.from({length:80},(_,i)=>({d:i*.25,f:(i+1)*.25,y:Math.floor(i/8)*60})))
  assert.equal(l.length,10)
  assert.equal(hauteur(l,-1),0)
  assert.equal(hauteur(l,30),540)
  // En pleine lecture, 60 pixels toutes les 2 secondes, sans temps mort.
  for(const hz of [30,60,120]){
    for(let i=5*hz;i<15*hz;i++){
      const v=(hauteur(l,(i+1)/hz)-hauteur(l,i/hz))*hz
      assert.ok(Math.abs(v-30)<.001)
    }
  }
})
test('les raccords restent continus et le silence ne fait pas défiler les lignes suivantes',()=>{
  const l=lignes([{d:0,f:.8,y:0},{d:1,f:1.13,y:44},{d:1.17,f:1.44,y:88},
    {d:1.5,f:3.1,y:153},{d:8,f:10,y:212},{d:10.3,f:11,y:256}])
  assert.equal(hauteur(l,5),153)
  assert.equal(hauteur(l,6),153)
  for(let i=1;i<12*120;i++){
    const delta=hauteur(l,i/120)-hauteur(l,(i-1)/120)
    assert.ok(delta>=-1e-8 && delta<2,'déplacement à '+i+'/120 s : '+delta)
  }
  assert.equal(hauteur(l,13),256)
  assert.equal(hauteur(l,0),0)
  assert.equal(hauteur([],0),0)
  assert.equal(hauteur(lignes([{d:1,y:42}]),100),42)
})
