import { $t } from '@primeuix/themes';
import { APP_SURFACE_PALETTES, APP_THEME_PRESETS, AppThemePresetName, AppThemeScale, AppThemeSurfaceOption } from './theme.config';

export const APP_PRIMARY_COLOR_OPTIONS = ['emerald', 'green', 'lime', 'orange', 'amber', 'yellow', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose', 'gray'] as const;

export function buildPrimaryColors(presetName: AppThemePresetName): AppThemeSurfaceOption[] {
    const presetPalette = (APP_THEME_PRESETS[presetName] as { primitive?: Record<string, AppThemeScale> }).primitive;
    const palettes: AppThemeSurfaceOption[] = [{ name: 'noir', palette: {} }];

    APP_PRIMARY_COLOR_OPTIONS.forEach((color) => {
        palettes.push({
            name: color,
            palette: presetPalette?.[color] ?? {}
        });
    });

    return palettes;
}

export function buildPresetExt(presetName: AppThemePresetName, primaryColorName: string) {
    const color = buildPrimaryColors(presetName).find((item) => item.name === primaryColorName) || { name: '', palette: {} };

    if (color.name === 'noir') {
        return {
            semantic: {
                primary: {
                    50: '{surface.50}',
                    100: '{surface.100}',
                    200: '{surface.200}',
                    300: '{surface.300}',
                    400: '{surface.400}',
                    500: '{surface.500}',
                    600: '{surface.600}',
                    700: '{surface.700}',
                    800: '{surface.800}',
                    900: '{surface.900}',
                    950: '{surface.950}'
                },
                colorScheme: {
                    light: {
                        primary: {
                            color: '{primary.950}',
                            contrastColor: '#ffffff',
                            hoverColor: '{primary.800}',
                            activeColor: '{primary.700}'
                        },
                        highlight: {
                            background: '{primary.950}',
                            focusBackground: '{primary.700}',
                            color: '#ffffff',
                            focusColor: '#ffffff'
                        }
                    },
                    dark: {
                        primary: {
                            color: '{primary.50}',
                            contrastColor: '{primary.950}',
                            hoverColor: '{primary.200}',
                            activeColor: '{primary.300}'
                        },
                        highlight: {
                            background: '{primary.50}',
                            focusBackground: '{primary.300}',
                            color: '{primary.950}',
                            focusColor: '{primary.950}'
                        }
                    }
                }
            }
        };
    }

    if (presetName === 'Nora') {
        return {
            semantic: {
                primary: color.palette,
                colorScheme: {
                    light: {
                        primary: {
                            color: '{primary.600}',
                            contrastColor: '#ffffff',
                            hoverColor: '{primary.700}',
                            activeColor: '{primary.800}'
                        },
                        highlight: {
                            background: '{primary.600}',
                            focusBackground: '{primary.700}',
                            color: '#ffffff',
                            focusColor: '#ffffff'
                        }
                    },
                    dark: {
                        primary: {
                            color: '{primary.500}',
                            contrastColor: '{surface.900}',
                            hoverColor: '{primary.400}',
                            activeColor: '{primary.300}'
                        },
                        highlight: {
                            background: '{primary.500}',
                            focusBackground: '{primary.400}',
                            color: '{surface.900}',
                            focusColor: '{surface.900}'
                        }
                    }
                }
            }
        };
    }

    return {
        semantic: {
            primary: color.palette,
            colorScheme: {
                light: {
                    primary: {
                        color: '{primary.500}',
                        contrastColor: '#ffffff',
                        hoverColor: '{primary.600}',
                        activeColor: '{primary.700}'
                    },
                    highlight: {
                        background: '{primary.50}',
                        focusBackground: '{primary.100}',
                        color: '{primary.700}',
                        focusColor: '{primary.800}'
                    }
                },
                dark: {
                    primary: {
                        color: '{primary.400}',
                        contrastColor: '{surface.900}',
                        hoverColor: '{primary.300}',
                        activeColor: '{primary.200}'
                    },
                    highlight: {
                        background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
                        focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
                        color: 'rgba(255,255,255,.87)',
                        focusColor: 'rgba(255,255,255,.87)'
                    }
                }
            }
        }
    };
}

export function applyTheme(presetName: AppThemePresetName, primaryColorName: string, surfaceName: string | null | undefined) {
    const preset = APP_THEME_PRESETS[presetName];
    const surfacePalette = APP_SURFACE_PALETTES.find((surface) => surface.name === surfaceName)?.palette;
    $t().preset(preset).preset(buildPresetExt(presetName, primaryColorName)).surfacePalette(surfacePalette).use({ useDefaultOptions: true });
}
