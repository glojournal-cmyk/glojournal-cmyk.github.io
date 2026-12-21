// Only these published local assets accompany the validated Standard B payloads.
// Never widen access to an arbitrary staging URL.
const scienceImages=new Set([
  '/qa-staging/science-visuals-20261205/dna-pairing.svg',
  '/qa-staging/science-visuals-20261205/microscopy-scale.svg',
  '/qa-staging/science-visuals-20261205/mitosis-samples.svg',
  '/qa-staging/science-visuals-20261206/biology-field-repair.svg',
  '/qa-staging/science-visuals-20261206/specialised-cell-repair.svg',
  '/qa-staging/science-real-micrographs-20261206/onion-epidermis-155-annotated.svg',
  '/qa-staging/science-real-micrographs-20261206/onion-root-tip-23581049708-annotated.svg'
])
export function questionDiagram(image,standardB){
  if(typeof image!=='string'||image.includes('..'))return ''
  if(/^\/content\/diagrams\/[A-Za-z0-9_./-]+\.(?:svg|png|webp|jpe?g)$/i.test(image))return image
  return standardB===true&&scienceImages.has(image)?image:''
}
