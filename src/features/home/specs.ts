export const specLabels = ['Material', 'Material Composition', 'Length', 'Sleeve Length', 'Neckline',
  'Design', 'Occasion', 'Fit', 'Style', 'Model Stats', 'Model Wears', 'Care Instructions'];
export const specTemplate = specLabels.map(l => `${l}: `).join('\n');
export const specRows = (specs: string) => (specs.trim() ? specs : specTemplate).split('\n').filter(l => l.trim()).map(line => {
  const [label = '', ...rest] = line.split(':');
  return { label: label.trim(), value: rest.join(':').trim() };
});
