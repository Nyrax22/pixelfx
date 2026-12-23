// The two colours a danger can be marked with. Out of a red mark you walk or roll; what is marked blue sweeps along the ground and can be jumped over.
export const RED = 0xff4a3a, BLUE = 0x35b4ff;
export const mark = (low) => (low ? BLUE : RED);
