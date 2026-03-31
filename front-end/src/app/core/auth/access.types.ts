import { Role } from './role';

export type AccessRule = {
  only?: Role[];
  except?: Role[];
};

export type AccessRuleLike = {
  access?: AccessRule;
  only?: Role[];
  except?: Role[];
};