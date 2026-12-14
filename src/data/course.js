// How the book is organized: a course is a list of semesters, and a semester is a list of parts (units).
//
// To add a semester, add its parts' data files and one entry below. Parts are numbered straight through the course,
// so Semester 2 begins with Part 5 and existing lesson numbers (1.1 to 4.16) never change.
// Nothing else counts parts or semesters: every page works them out from this list.
import u1 from './u1.js'; import u2 from './u2.js'; import u3 from './u3.js'; import u4 from './u4.js';
import u5 from './u5.js'; import u6 from './u6.js'; import u7 from './u7.js'; import u8 from './u8.js';
import u9 from './u9.js'; import u10 from './u10.js'; import u11 from './u11.js';

export const COURSE = {
  title: 'My Chemistry',
  semesters: [
    { id: 's1', n: 1, title: 'Semester 1', units: [u1, u2, u3, u4] },
    { id: 's2', n: 2, title: 'Semester 2', units: [u5, u6, u7, u8] },
    { id: 's3', n: 3, title: 'College Chemistry I', units: [u9, u10, u11] },
  ],
};
