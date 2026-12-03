/** Monotone interpolation from Corbel analytics Le, without demo sampling or invented observations. */
function chartRuns(values: Array<number | null>, width: number, height: number, minimum: number, maximum: number) {
  if (!values.length || width <= 0 || height <= 0 || maximum <= minimum || !Number.isFinite(maximum-minimum)) return [];
  const runs: Array<Array<{ x: number; y: number }>> = [];
  let run: Array<{ x: number; y: number }> = [];
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      if (run.length) runs.push(run);
      run = [];
      return;
    }
    run.push({ x: values.length === 1 ? width / 2 : index / (values.length - 1) * width, y: height - (value - minimum) / (maximum - minimum) * height });
  });
  if (run.length) runs.push(run);
  return runs.map(points => {
    const first = points[0]!;
    let path = `M${first.x},${first.y}`;
    const extent={firstX:first.x,lastX:points[points.length-1]!.x,length:points.length};
    if (points.length < 2) return {...extent,path};
    const differences = points.slice(1).map((point, index) => point.y - points[index]!.y);
    const slopes = points.map((_, index) => index === 0 ? differences[0]! : index === points.length - 1 ? differences[index - 1]! : differences[index - 1]! * differences[index]! <= 0 ? 0 : (differences[index - 1]! + differences[index]!) / 2);
    differences.forEach((difference, index) => {
      if (!difference) { slopes[index] = 0; slopes[index + 1] = 0; return; }
      const a = slopes[index]! / difference, b = slopes[index + 1]! / difference;
      const magnitude = a * a + b * b;
      if (magnitude > 9) {
        const factor = 3 / Math.sqrt(magnitude);
        slopes[index] = factor * a * difference;
        slopes[index + 1] = factor * b * difference;
      }
    });
    for (let index = 0; index < points.length - 1; index++) {
      const start = points[index]!, end = points[index + 1]!, step = (end.x - start.x) / 3;
      path += `C${start.x + step},${start.y + slopes[index]! / 3} ${end.x - step},${end.y - slopes[index + 1]! / 3} ${end.x},${end.y}`;
    }
    return {...extent,path};
  });
}

export function chartLine(values:Array<number|null>,width:number,height:number,minimum:number,maximum:number):string[]{
  return chartRuns(values,width,height,minimum,maximum).map(run=>run.path);
}
export function chartAreas(values:Array<number|null>,width:number,height:number,minimum:number,maximum:number,baseline:number):string[]{
  return chartRuns(values,width,height,minimum,maximum).filter(run=>run.length>1).map(run=>`${run.path}L${run.lastX},${baseline}L${run.firstX},${baseline}Z`);
}

export function chartExtent(values: Array<number | null>): [number, number] {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  let minimum = 0, maximum = 0;
  for (const value of present) { minimum = Math.min(minimum, value); maximum = Math.max(maximum, value); }
  return minimum === maximum ? [minimum, minimum + 1] : [minimum, maximum];
}

export function chartScale(values: Array<number | null>) {
  const [minimum,maximum]=chartExtent(values),span=maximum-minimum;
  if(!Number.isFinite(span))return {minimum,maximum,ticks:[] as number[]};
  const magnitude=10**Math.floor(Math.log10(span/4));
  const fraction=span/4/magnitude;
  const step=([1,2,2.5,5,10].find(value=>value>=fraction)??10)*magnitude;
  if(!Number.isFinite(step)||step<=0)return {minimum,maximum,ticks:[] as number[]};
  const low=Math.floor(minimum/step)*step,high=Math.ceil(maximum/step)*step;
  const count=Math.round((high-low)/step)+1;
  return {minimum:low,maximum:high,ticks:Array.from({length:count},(_,index)=>Number((low+index*step).toPrecision(12)))};
}
