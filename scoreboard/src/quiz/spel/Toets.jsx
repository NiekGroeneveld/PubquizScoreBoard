// A phone can direct too, but the TV hangs on a computer.
export const LAPTOP = matchMedia('(pointer: fine)').matches

// The key that does the same as the button it is on.
export const Toets = ({ children }) => (LAPTOP ? <kbd aria-hidden="true">{children}</kbd> : null)
