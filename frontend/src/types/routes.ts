export type AppRoute = {
  path: string;
  element?: string;
  protected?: boolean;
  roles?: string[];
  children?: AppRoute[];
};
