import { authService } from '../services/authService.js';

const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME || 'refreshToken';
const REFRESH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 días
const isProduction = process.env.NODE_ENV === 'production';

const refreshCookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'lax',
  secure: isProduction,
  maxAge: REFRESH_MAX_AGE_MS,
  path: '/auth',
};

function setRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions);
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    path: refreshCookieOptions.path,
    sameSite: refreshCookieOptions.sameSite,
    secure: refreshCookieOptions.secure,
  });
}

export const login = async (req, res, next) => {
  try {
    const { nombreUsuario, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login(nombreUsuario, password);
    setRefreshCookie(res, refreshToken);
    res.status(200).json({ accessToken, user });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const { user, accessToken, refreshToken: nuevoRefreshToken } = await authService.refresh(refreshToken);
    setRefreshCookie(res, nuevoRefreshToken);
    res.status(200).json({ accessToken, user });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logout(refreshToken);
    clearRefreshCookie(res);
    res.status(200).json({ message: 'Sesión cerrada' });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res) => {
  res.status(200).json({ user: req.user });
};
