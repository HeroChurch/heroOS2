// Comprehensive theme presets with complete token sets
export const THEME_PRESETS = {
    'modern-blue': {
        name: 'Modern Blue',
        description: 'Clean, professional design with blue accents',
        branding: {
            primaryColor: '#FFFFFF',
            secondaryColor: '#1F2937',
            accentColor: '#3B82F6',
            borderColor: '#E5E7EB',
            errorColor: '#EF4444',
            fontFamily: 'sans',
            formWidth: 'medium',
            fieldSpacing: 'medium',
            formPadding: 'medium',
            borderRadius: 'md',
            boxShadow: 'base',
            logoSize: 'medium',
            logoPosition: 'center',
            textAlign: 'left',
            lineHeight: 'normal',
            letterSpacing: 'normal',
            headingSize: 'xl',
            headingWeight: 'font-semibold',
            buttonStyle: {
                backgroundColor: '#3B82F6',
                textColor: '#FFFFFF',
                borderRadius: 'md',
                size: 'medium',
                fontWeight: '500'
            },
            inputBackground: '#FFFFFF',
            inputBorderRadius: 'md'
        }
    },
    'elegant-purple': {
        name: 'Elegant Purple',
        description: 'Sophisticated design with purple accents and serif typography',
        branding: {
            primaryColor: '#F8FAFC',
            secondaryColor: '#374151',
            accentColor: '#7C3AED',
            borderColor: '#E5E7EB',
            errorColor: '#EF4444',
            fontFamily: 'serif',
            formWidth: 'medium',
            fieldSpacing: 'relaxed',
            formPadding: 'large',
            borderRadius: 'lg',
            boxShadow: 'md',
            logoSize: 'large',
            logoPosition: 'center',
            textAlign: 'left',
            lineHeight: 'relaxed',
            letterSpacing: 'normal',
            headingSize: '2xl',
            headingWeight: 'font-bold',
            buttonStyle: {
                backgroundColor: '#7C3AED',
                textColor: '#FFFFFF',
                borderRadius: 'lg',
                size: 'large',
                fontWeight: '600'
            },
            inputBackground: '#FFFFFF',
            inputBorderRadius: 'lg'
        }
    },
    'warm-orange': {
        name: 'Warm Orange',
        description: 'Friendly, approachable design with warm orange tones',
        branding: {
            primaryColor: '#FFF7ED',
            secondaryColor: '#1C1917',
            accentColor: '#EA580C',
            borderColor: '#FED7AA',
            errorColor: '#DC2626',
            fontFamily: 'sans',
            formWidth: 'medium',
            fieldSpacing: 'medium',
            formPadding: 'medium',
            borderRadius: 'xl',
            boxShadow: 'lg',
            logoSize: 'medium',
            logoPosition: 'center',
            textAlign: 'left',
            lineHeight: 'normal',
            letterSpacing: 'normal',
            headingSize: 'xl',
            headingWeight: 'font-semibold',
            buttonStyle: {
                backgroundColor: '#EA580C',
                textColor: '#FFFFFF',
                borderRadius: 'xl',
                size: 'medium',
                fontWeight: '600'
            },
            inputBackground: '#FFFFFF',
            inputBorderRadius: 'xl'
        }
    },
    'fresh-green': {
        name: 'Fresh Green',
        description: 'Natural, calming design with green accents',
        branding: {
            primaryColor: '#F0FDF4',
            secondaryColor: '#14532D',
            accentColor: '#16A34A',
            borderColor: '#BBF7D0',
            errorColor: '#DC2626',
            fontFamily: 'sans',
            formWidth: 'medium',
            fieldSpacing: 'medium',
            formPadding: 'medium',
            borderRadius: 'md',
            boxShadow: 'sm',
            logoSize: 'medium',
            logoPosition: 'left',
            textAlign: 'left',
            lineHeight: 'normal',
            letterSpacing: 'normal',
            headingSize: 'lg',
            headingWeight: 'font-medium',
            buttonStyle: {
                backgroundColor: '#16A34A',
                textColor: '#FFFFFF',
                borderRadius: 'md',
                size: 'medium',
                fontWeight: '500'
            },
            inputBackground: '#FFFFFF',
            inputBorderRadius: 'md'
        }
    },
    'minimalist-gray': {
        name: 'Minimalist Gray',
        description: 'Ultra-clean design with subtle gray tones',
        branding: {
            primaryColor: '#FFFFFF',
            secondaryColor: '#111827',
            accentColor: '#6B7280',
            borderColor: '#F3F4F6',
            errorColor: '#EF4444',
            fontFamily: 'mono',
            formWidth: 'narrow',
            fieldSpacing: 'compact',
            formPadding: 'small',
            borderRadius: 'none',
            boxShadow: 'none',
            logoSize: 'small',
            logoPosition: 'left',
            textAlign: 'left',
            lineHeight: 'tight',
            letterSpacing: 'tight',
            headingSize: 'lg',
            headingWeight: 'font-normal',
            buttonStyle: {
                backgroundColor: '#111827',
                textColor: '#FFFFFF',
                borderRadius: 'none',
                size: 'small',
                fontWeight: '400'
            },
            inputBackground: '#F9FAFB',
            inputBorderRadius: 'none'
        }
    },
    'corporate-navy': {
        name: 'Corporate Navy',
        description: 'Professional corporate design with navy blue theme',
        branding: {
            primaryColor: '#F8FAFC',
            secondaryColor: '#0F172A',
            accentColor: '#1E40AF',
            borderColor: '#CBD5E1',
            errorColor: '#DC2626',
            fontFamily: 'sans',
            formWidth: 'large',
            fieldSpacing: 'medium',
            formPadding: 'large',
            borderRadius: 'sm',
            boxShadow: 'xl',
            logoSize: 'large',
            logoPosition: 'center',
            textAlign: 'left',
            lineHeight: 'normal',
            letterSpacing: 'wide',
            headingSize: '2xl',
            headingWeight: 'font-bold',
            buttonStyle: {
                backgroundColor: '#1E40AF',
                textColor: '#FFFFFF',
                borderRadius: 'sm',
                size: 'large',
                fontWeight: '700'
            },
            inputBackground: '#FFFFFF',
            inputBorderRadius: 'sm'
        }
    }
};

// Helper function to apply a theme preset to flow branding
export const applyThemePreset = (presetKey) => {
    const preset = THEME_PRESETS[presetKey];
    if (!preset) {
        console.warn(`Theme preset '${presetKey}' not found`);
        return {};
    }
    
    return {
        ...preset.branding,
        theme: presetKey
    };
};

// Get all available theme presets for UI display
export const getAvailableThemes = () => {
    return Object.entries(THEME_PRESETS).map(([key, preset]) => ({
        key,
        name: preset.name,
        description: preset.description,
        preview: {
            primaryColor: preset.branding.primaryColor,
            accentColor: preset.branding.accentColor,
            buttonColor: preset.branding.buttonStyle.backgroundColor
        }
    }));
};

// Comprehensive helper function to get branding styles for the entire form
export const getBrandingStyles = (branding) => {
    if (!branding) {
        return {
            // Provide sensible defaults when no branding is set
            fontFamily: 'system-ui, sans-serif',
            formWidth: '600px',
            fieldSpacing: '1.5rem',
            formPadding: '2rem',
            logoSize: '120px',
            buttonSize: { padding: '0.75rem 1.5rem', fontSize: '1rem' },
            headingSizeClass: 'text-xl',
            borderRadius: '6px',
            textAlign: 'left',
            lineHeight: '1.5',
            letterSpacing: 'normal'
        };
    }
    
    // Font family mapping with web-safe fallbacks
    const fontFamilyMap = {
        'system': 'system-ui, -apple-system, sans-serif',
        'sans': 'Inter, system-ui, -apple-system, sans-serif',
        'serif': 'Georgia, Times, serif',
        'mono': 'JetBrains Mono, Consolas, monospace',
        'playfair': 'Playfair Display, Georgia, serif',
        'roboto': 'Roboto, system-ui, sans-serif',
        'open-sans': 'Open Sans, system-ui, sans-serif',
        'custom': branding.customFontName || 'system-ui, sans-serif'
    };
    
    // Form width mapping for responsive layouts
    const formWidthMap = {
        'narrow': '400px',
        'small': '500px',
        'medium': '600px', 
        'large': '800px',
        'wide': '1000px',
        'full': '100%'
    };
    
    // Field spacing mapping for form layout
    const fieldSpacingMap = {
        'tight': '0.5rem',
        'compact': '0.75rem',
        'normal': '1rem',
        'medium': '1.5rem',
        'relaxed': '2rem',
        'loose': '2.5rem'
    };
    
    // Container padding mapping
    const paddingMap = {
        'none': '0',
        'xs': '0.5rem',
        'small': '1rem',
        'medium': '2rem',
        'large': '3rem',
        'xl': '4rem'
    };
    
    // Logo size mapping
    const logoSizeMap = {
        'xs': '40px',
        'small': '60px',
        'medium': '120px',
        'large': '180px',
        'xl': '240px'
    };
    
    // Button size and style mapping
    const buttonSizeMap = {
        'xs': { padding: '0.375rem 0.75rem', fontSize: '0.75rem', height: '32px' },
        'small': { padding: '0.5rem 1rem', fontSize: '0.875rem', height: '36px' },
        'medium': { padding: '0.75rem 1.5rem', fontSize: '1rem', height: '40px' },
        'large': { padding: '1rem 2rem', fontSize: '1.125rem', height: '48px' },
        'xl': { padding: '1.25rem 2.5rem', fontSize: '1.25rem', height: '56px' }
    };
    
    // Heading size mapping with responsive classes
    const headingSizeMap = {
        'sm': 'text-sm',
        'base': 'text-base', 
        'lg': 'text-lg',
        'xl': 'text-xl',
        '2xl': 'text-2xl',
        '3xl': 'text-3xl',
        '4xl': 'text-4xl'
    };
    
    // Border radius mapping
    const borderRadiusMap = {
        'none': '0',
        'sm': '2px',
        'base': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
        'full': '9999px'
    };
    
    // Text alignment options
    const textAlignMap = {
        'left': 'left',
        'center': 'center', 
        'right': 'right',
        'justify': 'justify'
    };
    
    // Line height mapping
    const lineHeightMap = {
        'tight': '1.25',
        'normal': '1.5',
        'relaxed': '1.75',
        'loose': '2'
    };
    
    // Letter spacing mapping 
    const letterSpacingMap = {
        'tighter': '-0.05em',
        'tight': '-0.025em', 
        'normal': '0',
        'wide': '0.025em',
        'wider': '0.05em',
        'widest': '0.1em'
    };
    
    // Shadow mapping for containers
    const shadowMap = {
        'none': 'none',
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'base': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
    };
    
    return {
        // Typography
        fontFamily: fontFamilyMap[branding.fontFamily] || fontFamilyMap.system,
        fontSize: branding.fontSize || '1rem',
        lineHeight: lineHeightMap[branding.lineHeight] || '1.5',
        letterSpacing: letterSpacingMap[branding.letterSpacing] || '0',
        textAlign: textAlignMap[branding.textAlign] || 'left',
        
        // Layout & Spacing
        formWidth: formWidthMap[branding.formWidth] || '600px',
        fieldSpacing: fieldSpacingMap[branding.fieldSpacing] || '1.5rem',
        formPadding: paddingMap[branding.formPadding] || '2rem',
        containerMargin: branding.containerMargin || '0 auto',
        
        // Visual Elements
        borderRadius: borderRadiusMap[branding.borderRadius] || '6px',
        boxShadow: shadowMap[branding.boxShadow] || 'none',
        logoSize: logoSizeMap[branding.logoSize] || '120px',
        logoPosition: branding.logoPosition || 'center',
        
        // Button Styling
        buttonSize: buttonSizeMap[branding.buttonStyle?.size] || buttonSizeMap.medium,
        buttonRadius: borderRadiusMap[branding.buttonStyle?.borderRadius] || '6px',
        
        // Heading Styles
        headingSizeClass: headingSizeMap[branding.headingSize] || 'text-xl',
        headingWeight: branding.headingWeight || 'font-semibold',
        
        // Advanced Options
        customClasses: branding.customClasses || '',
        customCSS: branding.customCSS || '',
        
        // Background & Container Styles
        containerStyles: {
            maxWidth: formWidthMap[branding.formWidth] || '600px',
            margin: branding.containerMargin || '0 auto',
            padding: paddingMap[branding.formPadding] || '2rem',
            backgroundColor: branding.primaryColor || '#FFFFFF',
            color: branding.secondaryColor || '#000000',
            fontFamily: fontFamilyMap[branding.fontFamily] || fontFamilyMap.system,
            fontSize: branding.fontSize || '1rem',
            lineHeight: lineHeightMap[branding.lineHeight] || '1.5',
            letterSpacing: letterSpacingMap[branding.letterSpacing] || '0',
            textAlign: textAlignMap[branding.textAlign] || 'left',
            borderRadius: borderRadiusMap[branding.borderRadius] || '6px',
            boxShadow: shadowMap[branding.boxShadow] || 'none',
            borderColor: branding.borderColor || '#E5E7EB',
            borderWidth: branding.borderWidth || '0',
            borderStyle: branding.borderStyle || 'solid',
            ...(branding.backgroundImage && {
                backgroundImage: `url(${branding.backgroundImage})`,
                backgroundSize: branding.backgroundSize || 'cover',
                backgroundPosition: branding.backgroundPosition || 'center',
                backgroundRepeat: branding.backgroundRepeat || 'no-repeat'
            })
        },
        
        // Input field styles
        inputStyles: {
            borderColor: branding.borderColor || '#E5E7EB',
            borderRadius: borderRadiusMap[branding.inputBorderRadius || branding.borderRadius] || '6px',
            borderWidth: branding.inputBorderWidth || '1px',
            backgroundColor: branding.inputBackground || '#FFFFFF',
            color: branding.secondaryColor || '#000000',
            fontSize: branding.inputFontSize || branding.fontSize || '1rem',
            padding: '0.75rem'
        },
        
        // Label styles  
        labelStyles: {
            color: branding.labelColor || branding.secondaryColor || '#000000',
            fontFamily: fontFamilyMap[branding.fontFamily] || fontFamilyMap.system,
            fontSize: branding.labelFontSize || '0.875rem',
            fontWeight: branding.labelFontWeight || 'font-medium',
            marginBottom: '0.5rem'
        }
    };
};