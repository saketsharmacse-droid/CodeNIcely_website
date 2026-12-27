/* saketjs ships no type declarations; only the part this site uses is typed. */
declare module "saketjs" {
  type Destroy = () => void;
  type MagnetOptions = { strength?: number; radius?: number; ease?: number; scaleOnHover?: number };
  const Saket: {
    magnet(target: string | Element | NodeList | Element[], options?: MagnetOptions): Destroy;
    version: string;
  };
  export default Saket;
}
