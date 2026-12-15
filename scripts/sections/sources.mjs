// Stage only the pinned OpenStax editions. Raw books stay outside app inputs.
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {academicEditions} from '../../src/academic-content.js';
import {books,language} from '../../src/academic-bank-extract-data.js';
const more = {
  'introduction-anthropology':['Introduction to Anthropology','418eedd9bef21ec1a6fa1b472c0d82c084e35c70'],
  'principles-finance':['Principles of Finance','e1283a2ffc060e7eef593151de3642ed79e12466'],
  'introduction-philosophy':['Introduction to Philosophy','ec2804507cf93609bcdd72cc2f2f5aea054a8ae5'],
  'college-physics':['College Physics 2e and College Physics for AP® Courses 2e','84147e8ddbb1a7d2689e235630b230e6b4f20480'],
  'university-physics':['University Physics, volumes 1–3','9364cbc32511afea3d4695e70a88687ffc1a3696'],
  'principles-economics-bundle':['Principles of Economics bundle','d0e5fcf6df9363727b71970378671fb7a804fce3'],
  statistics:['Statistics','2762445d71879a11499032d004a5b666754ac1c6'],
  'introduction-business':['Introduction to Business','9d3b8c44e4567d207424bc92d4f7ceffb1a9dcd5'],
  entrepreneurship:['Entrepreneurship','9c67d18c5faaa4cdb4cd087ce684c742e14f4005'],
  'principles-of-management':['Principles of Management and Organizational Behavior','54660e7c5d6b4495a796032457a70a94708f3eeb']
};
const root=process.argv[2];
if (!root) throw new Error('Pass a staging directory outside public files.');
mkdirSync(root,{recursive:true});
const save=(name,value)=>writeFileSync(join(root,name+'.json'), JSON.stringify(value));
save('books',{...books,...Object.fromEntries(Object.entries(more).map(([key,[title,sha]]) =>
  [key,[title,key,'https://github.com/openstax/osbooks-'+key+'/blob/'+sha]]))});
save('legacy',academicEditions.flatMap(set=>(set.sources??[]).map(({module,paragraph})=>module+':'+paragraph)));
save('words',language);
