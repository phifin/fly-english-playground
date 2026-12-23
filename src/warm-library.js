import {practiceEditionFile} from './practice-release.js';

export const libraryFiles=['atlas.json','boards.json',...(practiceEditionFile?[practiceEditionFile]:[])];

export function loadLearningLibrary(loadCollection){
 return Promise.all(libraryFiles.map(loadCollection));
}
