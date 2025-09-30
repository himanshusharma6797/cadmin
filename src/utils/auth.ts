import { makeActionCreator } from '.'
export const AUTH_SUCCESS = 'AUTH_SUCCESS' as const
export const LOGIN = 'LOGIN' as const
export const SIGNUP = 'SIGNUP' as const
export const LOGOUT = 'LOGOUT' as const
export const AUTH_FAILURE = 'AUTH_FAILURE' as const

export type AuthActionTypes =
  | typeof AUTH_SUCCESS
  | typeof LOGIN
  | typeof SIGNUP
  | typeof LOGOUT
  | typeof AUTH_FAILURE

export const login = makeActionCreator(LOGIN)
export const authSuccess = makeActionCreator(AUTH_SUCCESS)
export const logout = makeActionCreator(LOGOUT)
export const signUp = makeActionCreator(SIGNUP)
export const authFailure = makeActionCreator(AUTH_FAILURE)
