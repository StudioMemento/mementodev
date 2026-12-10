/** The same data drives the catalogue, the archive at the end of a project, the selector and the project sections. */
export const domains = { esperienze:'Esperienze', cinematiche:'Cinematiche', '3d':'3D', grafica:'Grafica', clothing:'Clothing', sketch:'Sketch' };
export const aliases = {
  hyperknife: 'hyperknife-epic', coricama: 'coricama-dark', meccanica: 'meccanica-albero-dentato',
  'footwear-jordan': 'footwear-hyper', 'footwear-xtreme': 'footwear-x3reme'
};
export const projectName = project => [project.title, project.variant].filter(Boolean).join(' ');
export const filterProjects = (projects, domain) => domain === 'all' ? projects : projects.filter(project => project.category === domain);
export const wrapIndex = (index, length) => (index % length + length) % length;
export const modulesFor = project => (project.modules || []).filter(module => module.items?.length);

const MEDIA = ['image', 'model', 'embed'];
const EXPERIENCE = ['web', 'model', 'pdf'];
const isUrl = value => typeof value === 'string' && /^(https:\/\/|(?:\/portfolio\/)?assets\/)/.test(value);

/**
 * Optional fields for the integration of each case study (see LEGGIMI):
 *   gallery     [{type:'image', src, thumb?, alt?}]       default: the images of the modules (then the overview)
 *   experience  {type:'web'|'model'|'pdf', url?, embed?, src?, poster?, title?, ratio?} | false
 *   vision      {copy, title?} | false
 */
export function validateProjects(projects) {
  const ids = new Set();
  if (!Array.isArray(projects) || !projects.length) throw new Error('Empty portfolio');
  for (const project of projects) {
    if (!/^[a-z0-9-]+$/.test(project.id) || ids.has(project.id)) throw new Error('Invalid or duplicate project ID');
    ids.add(project.id);
    if (!project.title || !project.cover || !Object.hasOwn(domains, project.category)) throw new Error(`Invalid project: ${project.id}`);
    const moduleIds = new Set(['overview']);
    for (const module of modulesFor(project)) {
      if (!/^[a-z0-9-]+$/.test(module.id) || moduleIds.has(module.id)) throw new Error(`Invalid module: ${project.id}/${module.id}`);
      moduleIds.add(module.id);
      for (const item of module.items) {
        if (!MEDIA.includes(item.type) || !(item.src || item.embed)) throw new Error(`Invalid media: ${project.id}/${module.id}`);
        if (item.type !== 'image' && !item.poster) throw new Error(`A poster is required: ${project.id}/${module.id}`);
      }
    }
    if (project.gallery !== undefined) {
      if (!Array.isArray(project.gallery) || project.gallery.some(item => item?.type !== 'image' || !isUrl(item.src))) throw new Error(`Invalid gallery: ${project.id}`);
    }
    const x = project.experience;
    if (x) {
      if (!EXPERIENCE.includes(x.type)) throw new Error(`Invalid experience type: ${project.id}`);
      if (x.type === 'web' && !isUrl(x.embed || x.url)) throw new Error(`An experience URL is required: ${project.id}`);
      if (x.type === 'model' && !isUrl(x.src)) throw new Error(`A 3D model file is required: ${project.id}`);
      if (x.type === 'pdf' && !isUrl(x.src)) throw new Error(`A PDF file is required: ${project.id}`);
      if (x.turntable && (x.type !== 'model' || !isUrl(x.turntable.directory) || !Number.isInteger(x.turntable.frames) || x.turntable.frames < 2)) throw new Error(`Invalid model views: ${project.id}`);
      if (x.poster && !isUrl(x.poster)) throw new Error(`Invalid experience poster: ${project.id}`);
    }
    const v = project.vision;
    if (v !== undefined && v !== null && v !== false && (typeof v !== 'object' || typeof v.copy !== 'string')) throw new Error(`Invalid vision: ${project.id}`);
  }
  return projects;
}
