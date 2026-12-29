import {build} from 'esbuild';
import {basename, posix} from 'node:path';

// Keep URLs used outside the module graph (HTML, workers, recovery and
// browser checks) and the roots used to group offline downloads stable.
// All emitted files stay one level below the site root for import.meta.url.
const entries = [
  'main', 'app', 'search-worker', 'welcome-art',
  'academic', 'course', 'path-session', 'language-workshops',
  'studio-room', 'studio-practice', 'check-ins', 'catalogue',
  'storage', 'practice-edition', 'cloud', 'academic-glosses'
].map(name => 'src/' + name + '.js');

export async function bundleModules(files) {
  const result = await build({
    entryPoints: entries, outdir: 'src', write: false,
    format: 'esm', target: 'es2022', bundle: true, splitting: true,
    minify: true, charset: 'utf8', chunkNames: 'shared-[hash]',
    plugins: [{
      name: 'public-modules',
      setup(build) {
        // Resolve only the checked, in-memory public inputs. These include
        // the search packs and catalogue digest injected by the publisher.
        build.onResolve({filter: /.*/}, ({path, importer}) => {
          const key = posix.join(posix.dirname(importer), path);
          if (!files.has(key) || !key.endsWith('.js')) throw Error('Unknown public module: ' + key);
          // These imports have independent lifecycles. In particular, a
          // failed child request must still exercise exam recovery.
          if (importer && (key === 'public-config.js' || entries.includes(key))) return {path, external: true};
          return {path: key, namespace: 'public'};
        });
        build.onLoad({filter: /.*/, namespace: 'public'}, ({path}) => ({contents: files.get(path)}));
      }
    }]
  });
  for (const name of files.keys()) if (name.startsWith('src/')) files.delete(name);
  // The release digest includes insertion order. Keep it stable across builds.
  result.outputFiles.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  for (const {path, contents} of result.outputFiles) files.set('src/' + basename(path), Buffer.from(contents));
}
