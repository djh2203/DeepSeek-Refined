// ==UserScript==
// @name         DeepSeek-Refined
// @namespace    https://github.com/djh2203/DeepSeek-Refined
// @version      2.2
// @description  一个 Tampermonkey 用户脚本，为网页版 DeepSeek Chat (chat.deepseek.com) 注入 Obsidian Border 主题风格的 Markdown 美化样式。通过覆盖 DeepSeek 的 CSS 变量系统，实现深色/浅色模式的全面配色定制。支持粗体、斜体、行内代码、数学公式的颜色自定义；各级标题左侧添加彩色圆角竖条装饰；引用块使用 Border 标志性的点阵图案背景。同时调整消息宽度为 75% 以获得更好的阅读体验。安装后自动跟随系统深浅色模式切换，无需手动配置。配色灵感来源于 Obsidian Border 主题。额外提供文字替换功能：点击右上角 ✎ 按钮可为页面文字配置替换规则，支持一个词对应多个替换词（随机生效）。AI 回复中的中英文括号（()、（）、[]、【】）连同括号内文字统一显示为 #9C9C9C 灰色，代码块与公式区域不受影响；该效果在主题面板底部提供「括号灰色」开关，可与其他主题自由组合开关；其下方的「输入框透明」开关（默认开启）可单独让聊天输入框背景变透明（保留原边框），不依赖背景图。
// @author       djh2203
// @match        https://chat.deepseek.com/*
// @icon         https://www.deepseek.com/favicon.ico
// @downloadURL https://update.greasyfork.org/scripts/585012/DeepSeek-Refined.user.js
// @updateURL https://update.greasyfork.org/scripts/585012/DeepSeek-Refined.meta.js
// ==/UserScript==

(function () {
    'use strict';

    if (window.__deepseek_refined_initialized) return;
    window.__deepseek_refined_initialized = true;

    // ========== 主题调色板 ==========
    const THEMES = {
        'Border': {
            light: {
                // 页面整体背景色（浅色模式）
                bg: '#F9F6F4',
                // 底层背景变量 --dsw-alias-bg-base（含透明通道）
                bgBase: '#F9F6F4',
                // 次级背景层 --dsw-alias-bg-layer-2（侧边栏/卡片等）
                bgLayer2: '#F2E0E4',
                // 三级背景层 --dsw-alias-bg-layer-3
                bgLayer3: '#EBE4F0',
                // 主要文字颜色
                labelPrimary: '#4A4348',
                // 次要文字颜色
                labelSecondary: '#8B7F88',
                // 三级文字颜色（弱化显示）
                labelTertiary: '#A9A0A6',
                // 说明性文字颜色
                labelCaption: '#8B7F88',
                // 品牌主色（链接/按钮/引用块竖条）
                brandPrimary: '#793f82',
                // 品牌文字颜色
                brandText: '#9B7AA0',
                // 边框颜色 1（最浅）
                borderL1: 'rgba(74, 67, 72, 0.06)',
                // 边框颜色 2
                borderL2: 'rgba(74, 67, 72, 0.10)',
                // 边框颜色 3（最深）
                borderL3: 'rgba(74, 67, 72, 0.14)',
                // 行内代码背景色
                inlineCodeBg: '#F2E0E4',
                // 代码块背景色
                codeBlockBg: '#FEFBF5',
                // 代码块标题栏背景色
                codeBannerBg: '#F7F0E3',
                // 粗体 (bold) 颜色
                strong: 'hsl(350, 80%, 55%)',
                // 斜体 (italic) 颜色
                em: 'hsl(28, 80%, 50%)',
                // 数学公式颜色
                math: '#1a6fb5',
                // 行内代码文字颜色
                inlineCodeText: '#dd1399',
                // 各级标题左侧竖条颜色，顺序为 [h1, h2, h3, h4, h5, h6]
                heading: ['#bd5151', '#c77b23', '#478f14', '#0585a8', '#726293', '#127d52'],
                // 引用块点阵图案颜色（纯 hex，不带 #）
                blockquoteDot: '000000',
                // 复制提示 Toast 背景色
                toastBg: '#fff',
                // 复制提示 Toast 文字颜色
                toastText: '#333',
            },
            dark: {
                bg: '#27282e',
                bgBase: '#27282e',
                bgLayer1: '#27282e',
                bgLayer2: '#2d2e34',
                bgLayer3: '#32333a',
                labelPrimary: 'hsl(232, 6%, 88%)',
                labelSecondary: 'hsl(232, 9%, 64%)',
                labelTertiary: 'hsl(232, 12%, 48%)',
                labelCaption: 'hsl(232, 9%, 56%)',
                brandPrimary: 'hsl(232, 70%, 65%)',
                brandText: 'hsl(232, 70%, 70%)',
                borderL1: 'rgba(255, 255, 255, 0.06)',
                borderL2: 'rgba(255, 255, 255, 0.10)',
                borderL3: 'rgba(255, 255, 255, 0.14)',
                strong: '#ff7881',
                em: '#fbbb83',
                math: '#8dd3f6',
                inlineCodeText: '#f2b6de',
                heading: ['#d18989', '#cea38d', '#93c89c', '#7eb8f1', '#bab3ef', '#7ec8c5'],
                blockquoteDot: 'ffffff',
                toastBg: '#2d2e34',
                toastText: '#e0e0e0',
            },
        },
        'Nord': {
            light: {
                bg: '#ECEFF4',
                bgBase: '#ECEFF4',
                bgLayer2: '#E5E9F0',
                bgLayer3: '#D8DEE9',
                labelPrimary: '#2E3440',
                labelSecondary: '#4C566A',
                labelTertiary: '#7B88A1',
                labelCaption: '#4C566A',
                brandPrimary: '#5E81AC',
                brandText: '#5E81AC',
                borderL1: 'rgba(46, 52, 64, 0.06)',
                borderL2: 'rgba(46, 52, 64, 0.10)',
                borderL3: 'rgba(46, 52, 64, 0.14)',
                inlineCodeBg: '#E5E9F0',
                codeBlockBg: '#FFFFFF',
                codeBannerBg: '#D8DEE9',
                strong: '#BF616A',
                em: '#D08770',
                math: '#5E81AC',
                inlineCodeText: '#5E81AC',
                heading: ['#BF616A', '#D08770', '#A88B3F', '#7FA46B', '#5E81AC', '#8E6F9E'],
                blockquoteDot: '000000',
                toastBg: '#FFFFFF',
                toastText: '#2E3440',
            },
            dark: {
                bg: '#2E3440',
                bgBase: '#2E3440',
                bgLayer1: '#2E3440',
                bgLayer2: '#3B4252',
                bgLayer3: '#434C5E',
                labelPrimary: '#ECEFF4',
                labelSecondary: '#D8DEE9',
                labelTertiary: '#7B88A1',
                labelCaption: '#D8DEE9',
                brandPrimary: '#88C0D0',
                brandText: '#88C0D0',
                borderL1: 'rgba(216, 222, 233, 0.06)',
                borderL2: 'rgba(216, 222, 233, 0.10)',
                borderL3: 'rgba(216, 222, 233, 0.14)',
                inlineCodeBg: '#434C5E',
                codeBlockBg: '#3B4252',
                codeBannerBg: '#434C5E',
                strong: '#BF616A',
                em: '#D08770',
                math: '#88C0D0',
                inlineCodeText: '#8FBCBB',
                heading: ['#BF616A', '#D08770', '#EBCB8B', '#A3BE8C', '#88C0D0', '#B48EAD'],
                blockquoteDot: 'ffffff',
                toastBg: '#3B4252',
                toastText: '#ECEFF4',
            },
        },
        'Twilight': {
            light: {
                bg: '#F7F3FB',
                bgBase: '#F7F3FB',
                bgLayer2: '#EDE4F5',
                bgLayer3: '#E3D4EF',
                labelPrimary: '#3D2E4F',
                labelSecondary: '#6E5C82',
                labelTertiary: '#9C8AB0',
                labelCaption: '#6E5C82',
                brandPrimary: '#8B5CF6',
                brandText: '#7C3AED',
                borderL1: 'rgba(61, 46, 79, 0.06)',
                borderL2: 'rgba(61, 46, 79, 0.10)',
                borderL3: 'rgba(61, 46, 79, 0.14)',
                inlineCodeBg: '#EDE4F5',
                codeBlockBg: '#FFFFFF',
                codeBannerBg: '#EDE4F5',
                strong: '#DB2777',
                em: '#D97706',
                math: '#6D28D9',
                inlineCodeText: '#8B5CF6',
                heading: ['#DB2777', '#D97706', '#A16207', '#059669', '#2563EB', '#7C3AED'],
                blockquoteDot: '000000',
                toastBg: '#FFFFFF',
                toastText: '#3D2E4F',
            },
            dark: {
                bg: '#1A1124',
                bgBase: '#1A1124',
                bgLayer1: '#1A1124',
                bgLayer2: '#241736',
                bgLayer3: '#2E1F44',
                labelPrimary: '#EDE4F5',
                labelSecondary: '#B9A6CC',
                labelTertiary: '#7E6C96',
                labelCaption: '#A894BC',
                brandPrimary: '#C084FC',
                brandText: '#D3A9FF',
                borderL1: 'rgba(237, 228, 245, 0.06)',
                borderL2: 'rgba(237, 228, 245, 0.10)',
                borderL3: 'rgba(237, 228, 245, 0.14)',
                inlineCodeBg: '#2E1F44',
                codeBlockBg: '#241736',
                codeBannerBg: '#2E1F44',
                strong: '#FF79C6',
                em: '#FFD866',
                math: '#82AAFF',
                inlineCodeText: '#C084FC',
                heading: ['#FF79C6', '#FFB86C', '#F1FA8C', '#50FA7B', '#8BE9FD', '#BD93F9'],
                blockquoteDot: 'ffffff',
                toastBg: '#241736',
                toastText: '#EDE4F5',
            },
        },
        'GitHub': {
            light: {
                bg: '#FFFFFF',
                bgBase: '#FFFFFF',
                bgLayer2: '#F6F8FA',
                bgLayer3: '#EFF3F6',
                labelPrimary: '#1F2328',
                labelSecondary: '#59636E',
                labelTertiary: '#8D959E',
                labelCaption: '#59636E',
                brandPrimary: '#0969DA',
                brandText: '#0969DA',
                borderL1: 'rgba(31, 35, 40, 0.06)',
                borderL2: 'rgba(31, 35, 40, 0.10)',
                borderL3: 'rgba(31, 35, 40, 0.14)',
                inlineCodeBg: '#EFF1F3',
                codeBlockBg: '#F6F8FA',
                codeBannerBg: '#EFF3F6',
                strong: '#CF222E',
                em: '#9A6700',
                math: '#8250DF',
                inlineCodeText: '#8250DF',
                heading: ['#CF222E', '#BC4C00', '#1A7F37', '#0969DA', '#8250DF', '#1F2328'],
                blockquoteDot: '000000',
                toastBg: '#FFFFFF',
                toastText: '#1F2328',
            },
            dark: {
                bg: '#0D1117',
                bgBase: '#0D1117',
                bgLayer1: '#0D1117',
                bgLayer2: '#161B22',
                bgLayer3: '#21262D',
                labelPrimary: '#E6EDF3',
                labelSecondary: '#9198A1',
                labelTertiary: '#7D8590',
                labelCaption: '#9198A1',
                brandPrimary: '#4493F8',
                brandText: '#4493F8',
                borderL1: 'rgba(230, 237, 243, 0.06)',
                borderL2: 'rgba(230, 237, 243, 0.10)',
                borderL3: 'rgba(230, 237, 243, 0.14)',
                inlineCodeBg: '#21262D',
                codeBlockBg: '#161B22',
                codeBannerBg: '#21262D',
                strong: '#FF7B72',
                em: '#D29922',
                math: '#A371F7',
                inlineCodeText: '#79C0FF',
                heading: ['#FF7B72', '#FFA657', '#7EE787', '#79C0FF', '#A371F7', '#9198A1'],
                blockquoteDot: 'ffffff',
                toastBg: '#21262D',
                toastText: '#E6EDF3',
            },
        },
        'Atom One': {
            light: {
                bg: '#FAFAFA',
                bgBase: '#FAFAFA',
                bgLayer2: '#F0F0F1',
                bgLayer3: '#E5E5E6',
                labelPrimary: '#383A42',
                labelSecondary: '#696C77',
                labelTertiary: '#A0A1A7',
                labelCaption: '#696C77',
                brandPrimary: '#4078F2',
                brandText: '#4078F2',
                borderL1: 'rgba(56, 58, 66, 0.06)',
                borderL2: 'rgba(56, 58, 66, 0.10)',
                borderL3: 'rgba(56, 58, 66, 0.14)',
                inlineCodeBg: '#F0F0F1',
                codeBlockBg: '#F5F5F6',
                codeBannerBg: '#E8E8EA',
                strong: '#E45649',
                em: '#C18401',
                math: '#4078F2',
                inlineCodeText: '#A626A4',
                heading: ['#E45649', '#C18401', '#986801', '#50A14F', '#4078F2', '#A626A4'],
                blockquoteDot: '000000',
                toastBg: '#FFFFFF',
                toastText: '#383A42',
            },
            dark: {
                bg: '#282C34',
                bgBase: '#282C34',
                bgLayer1: '#282C34',
                bgLayer2: '#2C313A',
                bgLayer3: '#353B45',
                labelPrimary: '#ABB2BF',
                labelSecondary: '#7F848E',
                labelTertiary: '#5C6370',
                labelCaption: '#7F848E',
                brandPrimary: '#61AFEF',
                brandText: '#61AFEF',
                borderL1: 'rgba(171, 178, 191, 0.06)',
                borderL2: 'rgba(171, 178, 191, 0.10)',
                borderL3: 'rgba(171, 178, 191, 0.14)',
                inlineCodeBg: '#353B45',
                codeBlockBg: '#21252B',
                codeBannerBg: '#2C313A',
                strong: '#E06C75',
                em: '#D19A66',
                math: '#61AFEF',
                inlineCodeText: '#98C379',
                heading: ['#E06C75', '#D19A66', '#E5C07B', '#98C379', '#61AFEF', '#C678DD'],
                blockquoteDot: 'ffffff',
                toastBg: '#2C313A',
                toastText: '#ABB2BF',
            },
        },
    };

    // AI 回复中中英文括号（小括号/中括号）的固定颜色，深浅色模式一致
    const BRACKET_COLOR = '#9C9C9C';

    // 「括号灰色」开关：与主题独立，默认开启
    const BRACKET_GRAY_KEY = 'dsr_bracket_gray';

    function isBracketGray() {
        try {
            const saved = localStorage.getItem(BRACKET_GRAY_KEY);
            if (saved === null) return true;
            return saved === '1';
        } catch (e) {
            return true;
        }
    }

    // 「输入框透明」开关：与主题、括号着色、背景图都独立，默认关闭。
    // 只清掉输入框容器的底色，边框/阴影仍由 DeepSeek 原样式提供。
    const INPUT_TRANSPARENT_KEY = 'dsr_input_transparent';
    const INPUT_TRANSPARENT_CLASS = 'dsr-input-transparent';
    const INPUT_BOX_CLASS = 'dsr-input-box';

    // ========== 由调色板生成 CSS ==========
    function buildCSS(theme) {
        const L = theme.light;
        const D = theme.dark;
        return `
            /* 仅在宽屏下收窄消息宽度，手机端保持原样 */
            @media (min-width: 768px) {
                :root {
                    --message-list-max-width: 75%;
                }
            }
            .ds-markdown table {
                width: max-content;
                max-width: 70%;
            }

            /* ========== 浅色模式 - Border 配色 ========== */
            body {
                --dsw-alias-bg-base: ${L.bgBase};
                --dsw-alias-bg-layer-1: ${L.bgBase};
                --dsw-alias-bg-layer-2: ${L.bgLayer2};
                --dsw-alias-bg-layer-3: ${L.bgLayer3};

                --dsw-alias-label-primary: ${L.labelPrimary};
                --dsw-alias-label-secondary: ${L.labelSecondary};
                --dsw-alias-label-tertiary: ${L.labelTertiary};
                --dsw-alias-label-caption: ${L.labelCaption};

                --dsw-alias-brand-primary: ${L.brandPrimary};
                --dsw-alias-brand-text: ${L.brandText};

                --dsw-alias-border-l1: ${L.borderL1};
                --dsw-alias-border-l2: ${L.borderL2};
                --dsw-alias-border-l3: ${L.borderL3};

                --dsw-alias-markdown-inline-code: ${L.inlineCodeBg};
                --dsw-alias-markdown-code-block: ${L.codeBlockBg};
                --dsw-alias-markdown-code-block-banner: ${L.codeBannerBg};

                /* 侧边栏填充色：DeepSeek 用它绘制侧边栏底色、日期标签的 box-shadow、底部渐隐等。
                   不覆盖的话，这些残留元素会保持 DeepSeek 原配色（深色下为 #1b1b1c，近黑），
                   在自定义底色上就会露出一条条黑条 */
                --dsw-specific-sidebar-fill: ${L.bg};

                /* 浅色模式纯色背景 */
                background-color: ${L.bg};
            }

            /* 确保纯色背景覆盖根容器 */
            html,
            #root,
            #root > div {
                background: inherit !important;
            }

            /* ========== 深色模式 - Border 主题配色 ========== */
            body[data-ds-dark-theme] {
                /* === 重置 body 背景为深色纯色 === */
                background-image: none !important;
                background-size: auto !important;
                animation: none !important;
                background-color: ${D.bg} !important;

                --dsw-alias-bg-base: ${D.bgBase};
                --dsw-alias-bg-layer-1: ${D.bgLayer1};
                --dsw-alias-bg-layer-2: ${D.bgLayer2};
                --dsw-alias-bg-layer-3: ${D.bgLayer3};

                --dsw-alias-label-primary: ${D.labelPrimary};
                --dsw-alias-label-secondary: ${D.labelSecondary};
                --dsw-alias-label-tertiary: ${D.labelTertiary};
                --dsw-alias-label-caption: ${D.labelCaption};

                --dsw-alias-brand-primary: ${D.brandPrimary};
                --dsw-alias-brand-text: ${D.brandText};

                /* 同步侧边栏填充色（含日期标签 box-shadow、日期行右侧“更多”按钮底色、底部渐隐） */
                --dsw-specific-sidebar-fill: ${D.bg};
            }
            /* 侧边栏背景与页面背景一致 */
            .b8812f16 {
                background-color: ${L.bg} !important;
                background: ${L.bg} !important;
            }
            body[data-ds-dark-theme] .b8812f16 {
                background-color: ${D.bg} !important;
                background: ${D.bg} !important;
            }

        /* 侧边栏底部渐变移除 */
        ._1d72f01 {
            background: transparent !important;
        }

        /* 对话头部和日期标签透明化 */
        .f8d1e4c0,
        .the-header,
        .f3d18f6a,
        ._5ab5d64,
        ._74c0879,
        ._245c867 {
            background-color: transparent !important;
            background: transparent !important;
        }

        /* 日期标签 .f3d18f6a 自带 box-shadow: 4px 0 0（原本用于遮住滚动内容，
           让标签底色延伸到列表内容区右缘）。标签被透明化后，这条阴影会作为一条
           孤立的竖条残留在每个日期右侧，颜色取自 DeepSeek 原侧边栏底色（深色下 #1b1b1c），
           与主题背景不一致时就表现为“黑条”，这里直接去掉 */
        .f3d18f6a {
            box-shadow: none !important;
        }

        /* 深色模式下强调文字颜色 */
            body[data-ds-dark-theme] .ds-markdown strong {
                color: ${D.strong} !important;
            }
            body[data-ds-dark-theme] .ds-markdown em {
                color: ${D.em} !important;
            }

        /* 浅色模式下强调文字颜色 */
            body .ds-markdown strong {
            color: ${L.strong} !important;
            }
            body .ds-markdown em {
            color: ${L.em} !important;
            }

            /* 数学公式颜色 - 深色模式 */
            body[data-ds-dark-theme] .ds-markdown-math,
            body[data-ds-dark-theme] .ds-markdown-math.katex-display,
            body[data-ds-dark-theme] .ds-markdown-math-display,
            body[data-ds-dark-theme] .ds-markdown-math-svg,
            body[data-ds-dark-theme] .katex,
            body[data-ds-dark-theme] .katex *,
            body[data-ds-dark-theme] .katex .base,
            body[data-ds-dark-theme] .katex .mord,
            body[data-ds-dark-theme] .katex .mbin,
            body[data-ds-dark-theme] .katex .mrel,
            body[data-ds-dark-theme] .katex .mopen,
            body[data-ds-dark-theme] .katex .mclose,
            body[data-ds-dark-theme] .katex .mpunct,
            body[data-ds-dark-theme] .katex .mop,
            body[data-ds-dark-theme] .katex .minner,
            body[data-ds-dark-theme] .math-inline,
            body[data-ds-dark-theme] .math-block {
                color: ${D.math} !important;
            }

            /* 数学公式颜色 - 浅色模式 */
            body:not([data-ds-dark-theme]) .ds-markdown-math,
            body:not([data-ds-dark-theme]) .katex,
            body:not([data-ds-dark-theme]) .katex *,
            body:not([data-ds-dark-theme]) .math-inline,
            body:not([data-ds-dark-theme]) .math-block {
                color: ${L.math} !important;
            }

            /* 行内代码颜色 */
            body .ds-markdown code:not(pre code):not(.md-code-block code) {
            color: ${L.inlineCodeText} !important;
            }
            body[data-ds-dark-theme] .ds-markdown code:not(pre code):not(.md-code-block code) {
            color: ${D.inlineCodeText} !important;
            }

            /* ========== AI 回复中的中英文括号着色（()（）[]【】），可在主题面板里关闭 ========== */
            ${isBracketGray() ? `
            body .ds-markdown .dsr-bracket {
                color: ${BRACKET_COLOR} !important;
            }` : ''}

            /* ========== 「输入框透明」开关 ========== */
            /* .aaff8b8f 是当前版本 DeepSeek 的输入框卡片类名，.dsr-input-box 是脚本
               按几何位置动态打上去的标记（哈希类名每次发版都会变，所以要两条腿走路）。
               只清底色/背景图/磨砂，边框、圆角、阴影、文字都不动。
               伪元素也要清：DeepSeek 的玻璃底色有几版是画在 ::before 上的 */
            body.dsr-input-transparent .aaff8b8f,
            body.dsr-input-transparent .aaff8b8f::before,
            body.dsr-input-transparent .aaff8b8f::after,
            body.dsr-input-transparent ._77cefa5,
            body.dsr-input-transparent .dsr-input-box,
            body.dsr-input-transparent .dsr-input-box::before,
            body.dsr-input-transparent .dsr-input-box::after,
            /* 纯 CSS 兜底：靠结构关系找「包着输入框的外壳」和它再上一层（底部栏），
               即使 JS 的几何定位没命中也能生效；._77cefa5 是输入框卡片本身 */
            body.dsr-input-transparent div:has(> ._77cefa5),
            body.dsr-input-transparent div:has(> div > ._77cefa5) {
                background: transparent !important;
                background-color: transparent !important;
                background-image: none !important;
                -webkit-backdrop-filter: none !important;
                backdrop-filter: none !important;
            }

            /* 标题左侧竖条 */
            .ds-markdown h1, .ds-markdown h2, .ds-markdown h3,
            .ds-markdown h4, .ds-markdown h5, .ds-markdown h6 {
                border-left: none !important;
                padding-left: 16px !important;
                position: relative;
            }
            .ds-markdown h1::before, .ds-markdown h2::before, .ds-markdown h3::before,
            .ds-markdown h4::before, .ds-markdown h5::before, .ds-markdown h6::before {
                content: "";
                position: absolute;
                left: 0;
                top: 4px;
                bottom: 4px;
                width: 4px;
                border-radius: 4px;
            }

            /* 深色模式标题竖条颜色 */
            body[data-ds-dark-theme] .ds-markdown h1::before { background: ${D.heading[0]}; }
            body[data-ds-dark-theme] .ds-markdown h2::before { background: ${D.heading[1]}; }
            body[data-ds-dark-theme] .ds-markdown h3::before { background: ${D.heading[2]}; }
            body[data-ds-dark-theme] .ds-markdown h4::before { background: ${D.heading[3]}; }
            body[data-ds-dark-theme] .ds-markdown h5::before { background: ${D.heading[4]}; }
            body[data-ds-dark-theme] .ds-markdown h6::before { background: ${D.heading[5]}; }

        /* 浅色模式标题竖条颜色 */
        body .ds-markdown h1::before { background: ${L.heading[0]}; }
        body .ds-markdown h2::before { background: ${L.heading[1]}; }
        body .ds-markdown h3::before { background: ${L.heading[2]}; }
        body .ds-markdown h4::before { background: ${L.heading[3]}; }
        body .ds-markdown h5::before { background: ${L.heading[4]}; }
        body .ds-markdown h6::before { background: ${L.heading[5]}; }

        /* 引用块样式 - Border 风格 */
            .ds-markdown blockquote {
                border-left: none !important;
                border-radius: 6px;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23${L.blockquoteDot}' fill-opacity='0.12' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E");
                position: relative;
            }
            body[data-ds-dark-theme] .ds-markdown blockquote {
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23${D.blockquoteDot}' fill-opacity='0.12' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E");
            }
            .ds-markdown blockquote blockquote {
                background-image: none !important;
            }
            .ds-markdown blockquote::before {
                content: "";
                position: absolute;
                left: 0;
                top: 8px;
                bottom: 8px;
                width: 4px;
                border-radius: 4px;
                background: var(--dsw-alias-brand-primary);
            }

            /* ========== 行内代码点击复制样式 ========== */
            .ds-markdown code:not(pre code):not(.md-code-block code) {
                cursor: pointer;
            }

            /* Toast 弹窗样式 */
            .ds-copy-toast {
                position: fixed;
                top: 16px;
                left: 50%;
                transform: translateX(-50%) translateY(-20px);
                background: ${L.toastBg};
                border-radius: 8px;
                padding: 12px 20px;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
                display: flex;
                align-items: center;
                gap: 8px;
                z-index: 99999;
                opacity: 0;
                transition: all 0.3s ease;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 14px;
                color: ${L.toastText};
            }
            .ds-copy-toast.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
            .ds-copy-toast-icon {
                width: 20px;
                height: 20px;
                background: #52c41a;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .ds-copy-toast-icon svg {
                width: 12px;
                height: 12px;
                fill: none;
                stroke: #fff;
                stroke-width: 2.5;
                stroke-linecap: round;
                stroke-linejoin: round;
            }

            /* 深色模式 Toast */
            body[data-ds-dark-theme] .ds-copy-toast {
                background: ${D.toastBg};
                color: ${D.toastText};
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
            }

            /* ========== 主题切换按钮 ========== */
            .dsr-theme-picker {
                position: fixed;
                top: 14px;
                right: 14px;
                z-index: 2147483000;
            }
            /* 桌面端头部更高，往下移避免遮挡分享图标；手机端保持默认 */
            @media (min-width: 768px) {
                .dsr-theme-picker {
                    top: 60px;
                }
            }
            .dsr-theme-btn {
                width: 36px;
                height: 36px;
                border: 1px solid ${L.borderL2};
                border-radius: 50%;
                background: ${L.toastBg};
                color: ${L.toastText};
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
                transition: transform 0.15s ease;
            }
            .dsr-theme-btn:hover { transform: scale(1.05); }
            .dsr-theme-btn svg { width: 18px; height: 18px; }
            .dsr-theme-menu {
                position: absolute;
                top: 44px;
                right: 0;
                display: none;
                min-width: 150px;
                padding: 4px;
                border-radius: 10px;
                background: ${L.toastBg};
                color: ${L.toastText};
                border: 1px solid ${L.borderL2};
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
            }
            .dsr-theme-picker.open .dsr-theme-menu { display: block; }
            .dsr-theme-option {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 13px;
                line-height: 1.4;
                cursor: pointer;
            }
            .dsr-theme-option:hover { background: ${L.bgLayer2}; }
            .dsr-theme-option .dsr-check {
                visibility: hidden;
                font-size: 12px;
            }
            .dsr-theme-option.active {
                color: ${L.brandPrimary};
                font-weight: 600;
            }
            .dsr-theme-option.active .dsr-check { visibility: visible; }
            /* 主题列表与「括号灰色」开关之间的分隔线 */
            .dsr-theme-divider {
                height: 1px;
                margin: 4px 6px;
                background: currentColor;
                opacity: 0.12;
            }

            /* 深色模式主题切换按钮 */
            body[data-ds-dark-theme] .dsr-theme-btn {
                background: ${D.toastBg};
                color: ${D.toastText};
                border-color: ${D.borderL2};
            }
            body[data-ds-dark-theme] .dsr-theme-menu {
                background: ${D.toastBg};
                color: ${D.toastText};
                border-color: ${D.borderL2};
            }
            body[data-ds-dark-theme] .dsr-theme-option:hover { background: ${D.bgLayer2}; }
            body[data-ds-dark-theme] .dsr-theme-option.active { color: ${D.brandPrimary}; }
        `;
    }

    // ========== 主题切换按钮 ==========
    const THEME_STORAGE_KEY = 'dsr_theme';

    // 由括号着色模块在初始化时注入，用于切换开关后立即重算
    let refreshBrackets = null;
    // 由背景图模块注入：切换「输入框透明」时重算背景图那份 CSS
    let refreshBgCss = null;

    function getThemeName() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            if (saved && THEMES[saved]) return saved;
        } catch (e) { /* ignore */ }
        return Object.keys(THEMES)[0];
    }

    function applyTheme(name) {
        if (!THEMES[name]) return;
        style.textContent = buildCSS(THEMES[name]);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, name);
        } catch (e) { /* ignore */ }
        document.querySelectorAll('.dsr-theme-option[data-theme]').forEach((opt) => {
            opt.classList.toggle('active', opt.dataset.theme === name);
        });
    }

    // 「括号灰色」开关：可与其他主题并选，互不影响
    function setBracketGray(enabled) {
        try {
            localStorage.setItem(BRACKET_GRAY_KEY, enabled ? '1' : '0');
        } catch (e) { /* ignore */ }
        style.textContent = buildCSS(THEMES[getThemeName()]);
        const opt = document.querySelector('.dsr-bracket-option');
        if (opt) opt.classList.toggle('active', enabled);
        if (typeof refreshBrackets === 'function') refreshBrackets();
    }

    function isInputTransparent() {
        try {
            const saved = localStorage.getItem(INPUT_TRANSPARENT_KEY);
            if (saved === null) return true;
            return saved === '1';
        } catch (e) {
            return true;
        }
    }

    // 计算样式的 backgroundColor 可能是 rgb() / rgba() / color(srgb ...) / transparent
    function colorAlpha(color) {
        if (!color || color === 'transparent' || color === 'none') return 0;
        const m = /^rgba?\(([^)]+)\)$/i.exec(color.trim());
        if (!m) return 1;
        const parts = m[1].split(/[,/\s]+/).filter(Boolean).map(parseFloat);
        if (parts.length < 4) return 1;
        return isNaN(parts[3]) ? 1 : parts[3];
    }

    // 找聊天输入框：页面上可能有多个输入类节点，取最靠屏幕下方、尺寸正常的那一个
    // （textarea / contenteditable / role=textbox 都算，兼容 DeepSeek 换实现）
    function findComposerInput() {
        const nodes = document.querySelectorAll('textarea, [contenteditable="true"], [role="textbox"]');
        let best = null;
        let bestBottom = -1;
        for (let i = 0; i < nodes.length; i++) {
            const el = nodes[i];
            if (!el.getClientRects().length) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 40 || r.height < 10) continue;
            // contenteditable 可能套在 textarea 外层，取最内层的那个
            if (el.querySelector('textarea, [contenteditable="true"], [role="textbox"]')) continue;
            if (r.bottom > bestBottom) {
                bestBottom = r.bottom;
                best = el;
            }
        }
        return best;
    }

    // 输入框「透视」：从输入框往上整条祖先链都算一遍，谁画了实色底就把谁打通。
    // 只清输入框本身没用 —— 背景图挂在 body::after(z-index:-1) 上，
    // 输入框下面还有聊天容器在画实色，透出来的是那层容器，不是图。
    // DeepSeek 当前版本的输入框外壳 / 卡片类名，只当首选，哈希变了也能靠几何命中
    const KNOWN_BOX_SELECTOR = '.aaff8b8f, ._77cefa5';

    // 判断某个节点原本有没有画底色。注意：一旦被我们清过，computed 就是透明了，
    // 所以要靠「已带标记」反推，否则每轮扫描都会把自己清过的节点判成“没底色”，
    // 造成 打标记→摘标记→再打标记 的震荡（最后停在哪层纯看运气）
    function paintedBefore(el) {
        if (el.classList.contains(INPUT_BOX_CLASS)) return true;
        const cs = getComputedStyle(el);
        return colorAlpha(cs.backgroundColor) > 0.02 ||
            (cs.backgroundImage && cs.backgroundImage !== 'none');
    }

    function collectInputBoxes() {
        const list = [];
        const add = (el) => {
            if (el && list.indexOf(el) === -1) list.push(el);
        };
        const ta = findComposerInput();
        if (!ta) return list;

        // 首选：已知的卡片类名，命中就用它兜住（哪怕它的底色是画在伪元素上）
        const known = typeof ta.closest === 'function' ? ta.closest(KNOWN_BOX_SELECTOR) : null;
        add(known);

        // 整条祖先链（不再限制高度）：最近三层无条件打通（框体/外壳/底部栏），
        // 更上层只清「原本画了实色底」的，一起清掉才能真正露出背景图
        let el = ta.parentElement;
        let depth = 0;
        while (el && el !== document.body && el !== document.documentElement && depth < 14) {
            const r = el.getBoundingClientRect();
            if (r.height > 0 && r.width > 40 && (depth < 3 || paintedBefore(el))) {
                add(el);
            }
            el = el.parentElement;
            depth++;
        }

        // 兄弟遮罩：底部渐隐 / 磨砂层通常不是输入框的祖先，而是和它同级的
        // 不接收鼠标事件的装饰层。从输入框往上 6 层，把每层的兄弟里「跟输入框
        // 区域重叠、画了渐变或实色、且 pointer-events:none」的一起清掉
        const ir = ta.getBoundingClientRect();
        let node = ta.parentElement;
        let lvl = 0;
        while (node && node !== document.body && lvl < 6) {
            const parent = node.parentElement;
            if (!parent) break;
            const kids = parent.children;
            for (let i = 0; i < kids.length; i++) {
                const sib = kids[i];
                if (sib === node || sib.contains(ta)) continue;
                const sr = sib.getBoundingClientRect();
                if (!sr.width || !sr.height || sr.height > 400) continue;
                const near = sr.right > ir.left && sr.left < ir.right &&
                    sr.bottom > ir.top - 140 && sr.top < ir.bottom + 140;
                if (!near) continue;
                const scs = getComputedStyle(sib);
                if (scs.pointerEvents !== 'none') continue;
                if (!paintedBefore(sib)) continue;
                add(sib);
            }
            node = parent;
            lvl++;
        }

        // 兜底：一个都没命中（底色画在伪元素 / 变量解析失败），取最靠近输入框的两层
        if (!list.length) {
            el = ta.parentElement;
            for (let i = 0; i < 2 && el && el !== document.body; i++, el = el.parentElement) add(el);
        }

        // 有些版本把底色画在「几乎盖满整个框」的子层上（不是 textarea 的祖先），
        // 按覆盖面积补一刀：宽高都占 90% 以上、且自己画了底色的子节点也算
        const extra = [];
        for (let i = 0; i < list.length; i++) {
            const box = list[i];
            const br = box.getBoundingClientRect();
            if (!br.width || !br.height) continue;
            const kids = box.children;
            for (let j = 0; j < kids.length; j++) {
                const kid = kids[j];
                if (!kid.getClientRects().length) continue;
                const kr = kid.getBoundingClientRect();
                if (kr.width < br.width * 0.9 || kr.height < br.height * 0.9) continue;
                if (paintedBefore(kid)) extra.push(kid);
            }
        }
        for (let i = 0; i < extra.length; i++) {
            if (list.indexOf(extra[i]) === -1) list.push(extra[i]);
        }
        return list;
    }

    // 打/摘标记。节点没变就跳过，避免流式输出时反复触发样式重算

    // 用内联 !important 兜底：脚本自己的 `#root > div { background: inherit !important }`
    // 是 id 级优先级，普通 class 规则压不住，必须走内联才稳
    const BOX_INLINE_PROPS = ['background', 'background-color', 'background-image', '-webkit-backdrop-filter', 'backdrop-filter'];

    function tagInputBox(el) {
        if (!el.__dsrBoxStyle) {
            const saved = {};
            for (let i = 0; i < BOX_INLINE_PROPS.length; i++) {
                const p = BOX_INLINE_PROPS[i];
                saved[p] = [el.style.getPropertyValue(p), el.style.getPropertyPriority(p)];
            }
            el.__dsrBoxStyle = saved;
        }
        el.classList.add(INPUT_BOX_CLASS);
        el.style.setProperty('background', 'transparent', 'important');
        el.style.setProperty('background-color', 'transparent', 'important');
        el.style.setProperty('background-image', 'none', 'important');
        el.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
        el.style.setProperty('backdrop-filter', 'none', 'important');
    }

    function untagInputBox(el) {
        el.classList.remove(INPUT_BOX_CLASS);
        const saved = el.__dsrBoxStyle;
        if (!saved) return;
        for (let i = 0; i < BOX_INLINE_PROPS.length; i++) {
            const p = BOX_INLINE_PROPS[i];
            const v = saved[p];
            if (v && v[0]) el.style.setProperty(p, v[0], v[1] || '');
            else el.style.removeProperty(p);
        }
        delete el.__dsrBoxStyle;
    }

    function applyInputBoxTags() {
        const prev = document.querySelectorAll('.' + INPUT_BOX_CLASS);
        const next = isInputTransparent() ? collectInputBoxes() : [];

        let same = prev.length === next.length;
        if (same) {
            for (let i = 0; i < next.length; i++) {
                if (Array.prototype.indexOf.call(prev, next[i]) === -1) { same = false; break; }
            }
            // 站点若把内联样式整段重写掉，这里能发现并重新打一遍
            if (same) {
                for (let i = 0; i < next.length; i++) {
                    if (next[i].style.getPropertyPriority('background-color') !== 'important') { same = false; break; }
                }
            }
        }
        if (same) return;

        for (let i = 0; i < prev.length; i++) untagInputBox(prev[i]);
        for (let i = 0; i < next.length; i++) tagInputBox(next[i]);
    }

    // React 会换掉输入区节点，低频重扫一次即可（只在开关打开时跑）
    let inputBoxScanTimer = null;
    function scheduleInputBoxScan() {
        if (inputBoxScanTimer || !isInputTransparent()) return;
        inputBoxScanTimer = setTimeout(() => {
            inputBoxScanTimer = null;
            applyInputBoxTags();
        }, 400);
    }

    function applyInputTransparent(enabled) {
        const body = document.body;
        if (body) body.classList.toggle(INPUT_TRANSPARENT_CLASS, enabled);
        // 开关关掉时 collectInputBoxes 返回空列表，这里会顺手把旧标记全部摘掉
        applyInputBoxTags();
    }

    function setInputTransparent(enabled) {
        try {
            localStorage.setItem(INPUT_TRANSPARENT_KEY, enabled ? '1' : '0');
        } catch (e) { /* ignore */ }
        applyInputTransparent(enabled);
        const opt = document.querySelector('.dsr-input-option');
        if (opt) opt.classList.toggle('active', enabled);
        // 背景图模块那份 CSS 里也有一条随开关走的规则，必须一起重算
        if (typeof refreshBgCss === 'function') refreshBgCss();
    }

    function createThemePicker() {
        const names = Object.keys(THEMES);
        const current = getThemeName();

        const picker = document.createElement('div');
        picker.className = 'dsr-theme-picker';

        const btn = document.createElement('button');
        btn.className = 'dsr-theme-btn';
        btn.type = 'button';
        btn.title = '切换主题';
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="5" r="1.7"/><circle cx="19" cy="9" r="1.7"/><circle cx="17" cy="18" r="1.7"/><circle cx="7" cy="18" r="1.7"/><circle cx="5" cy="9" r="1.7"/></svg>';

        const menu = document.createElement('div');
        menu.className = 'dsr-theme-menu';
        names.forEach((name) => {
            const opt = document.createElement('div');
            opt.className = 'dsr-theme-option';
            opt.dataset.theme = name;
            opt.innerHTML = `<span>${name}</span><span class="dsr-check">✓</span>`;
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                applyTheme(name);
                picker.classList.remove('open');
            });
            if (name === current) opt.classList.add('active');
            menu.appendChild(opt);
        });

        // 分隔线 + 「括号灰色」开关（与主题独立，可同时选中或都取消）
        const divider = document.createElement('div');
        divider.className = 'dsr-theme-divider';
        menu.appendChild(divider);

        const bracketOpt = document.createElement('div');
        bracketOpt.className = 'dsr-theme-option dsr-bracket-option';
        bracketOpt.title = 'AI 回复中的括号及括号内文字是否显示为 #9C9C9C';
        bracketOpt.innerHTML = '<span>括号灰色</span><span class="dsr-check">✓</span>';
        if (isBracketGray()) bracketOpt.classList.add('active');
        bracketOpt.addEventListener('click', (e) => {
            e.stopPropagation();
            const next = !isBracketGray();
            setBracketGray(next);
            // 不关闭面板，方便和主题一起切换
        });
        menu.appendChild(bracketOpt);

        // 「输入框透明」开关：紧跟在「括号灰色」下方，同样与主题独立
        const inputOpt = document.createElement('div');
        inputOpt.className = 'dsr-theme-option dsr-input-option';
        inputOpt.title = '聊天输入框背景是否透明（保留边框与阴影）';
        inputOpt.innerHTML = '<span>输入框透明</span><span class="dsr-check">✓</span>';
        if (isInputTransparent()) inputOpt.classList.add('active');
        inputOpt.addEventListener('click', (e) => {
            e.stopPropagation();
            setInputTransparent(!isInputTransparent());
            // 同样不关闭面板，方便和主题、括号着色一起切换
        });
        menu.appendChild(inputOpt);

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            picker.classList.toggle('open');
        });

        picker.appendChild(btn);
        picker.appendChild(menu);
        document.body.appendChild(picker);

        document.addEventListener('click', () => picker.classList.remove('open'));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') picker.classList.remove('open');
        });
    }

    const style = document.createElement('style');
    style.textContent = buildCSS(THEMES[getThemeName()]);
    document.head.appendChild(style);
    // 读出「输入框透明」开关的保存值（默认开启），先给输入框打上标记
    applyInputTransparent(isInputTransparent());
    // 输入区是 React 渲染的，节点被换掉后需要重新标记；防抖 400ms，不跟着每一次 DOM 变动跑
    let inputBoxObserver = null;
    try {
        inputBoxObserver = new MutationObserver(scheduleInputBoxScan);
        inputBoxObserver.observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* ignore */ }
    createThemePicker();

    // ========== AI 回复括号着色 ==========
    // 把 .ds-markdown（AI 输出的 Markdown 区域）里成对的中英文小括号 ()、（）、
    // 中英文中括号 []、【】连同括号内的文字一起包进 span.dsr-bracket，
    // 由上面的 CSS 统一染成 #9C9C9C。未配对的括号只染括号本身。
    // 代码块、行内代码、数学公式等区域不处理，避免破坏渲染与复制。
    (function installBracketStyler() {
        'use strict';

        // 中英文小括号 + 中英文中括号
        const BRACKET_RE = /[()（）[\]【】]/;
        const OPENERS = { '(': ')', '（': '）', '[': ']', '【': '】' };
        const CLOSERS = { ')': '(', '）': '（', ']': '[', '】': '【' };
        const SKIP_SELECTOR = 'pre, code, .md-code-block, .md-code-block-banner-wrap, .katex, .katex-display, .ds-markdown-math, .math-inline, .math-block, .dsr-replacer, .ds-copy-toast, textarea, input, script, style';
        // 以块级容器为处理单元：括号配对不跨段落 / 列表项，流式更新时也只重排一小段
        const SCOPE_SELECTOR = 'p, li, h1, h2, h3, h4, h5, h6, blockquote, td, th, dt, dd, figcaption, .ds-markdown';

        // 处理单元：最近的块级容器
        function findScope(el) {
            if (!el || typeof el.closest !== 'function') return null;
            return el.closest(SCOPE_SELECTOR);
        }

        // 收集属于该处理单元的文本节点，拼成整串方便做括号配对
        function collect(scope) {
            const entries = [];
            let text = '';
            const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
                acceptNode(node) {
                    const p = node.parentElement;
                    if (!p || p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
                    // 只处理直属本文本单元的文本，嵌套块交给它自己处理
                    if (findScope(p) !== scope) return NodeFilter.FILTER_REJECT;
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            while (walker.nextNode()) {
                const node = walker.currentNode;
                const value = node.nodeValue;
                if (!value) continue;
                entries.push({ node: node, start: text.length, end: text.length + value.length });
                text += value;
            }
            return { entries: entries, text: text };
        }

        // 括号配对：返回需要着色的区间（含括号本身），未配对的括号只标括号
        function findRanges(text) {
            const stack = [];
            const ranges = [];
            for (let i = 0; i < text.length; i++) {
                const ch = text.charAt(i);
                if (OPENERS[ch]) {
                    stack.push({ ch: ch, index: i });
                } else if (CLOSERS[ch]) {
                    let hit = -1;
                    for (let j = stack.length - 1; j >= 0; j--) {
                        if (stack[j].ch === CLOSERS[ch]) { hit = j; break; }
                    }
                    if (hit === -1) {
                        // 孤立的闭括号
                        ranges.push({ start: i, end: i });
                    } else {
                        ranges.push({ start: stack[hit].index, end: i });
                        stack.splice(hit, 1);
                    }
                }
            }
            // 未闭合的开括号：只给括号本身着色
            stack.forEach((item) => ranges.push({ start: item.index, end: item.index }));

            ranges.sort((a, b) => (a.start - b.start) || (b.end - a.end));
            // 去掉被外层区间完全覆盖的内层区间
            const flat = [];
            let cursor = 0;
            ranges.forEach((r) => {
                if (r.start < cursor) return;
                flat.push(r);
                cursor = r.end + 1;
            });
            return flat;
        }

        // 把文本节点中 [start, end] 这一段包进 span.dsr-bracket
        function wrapInNode(node, start, end) {
            let target = node;
            if (start > 0) target = target.splitText(start);
            const len = end - start + 1;
            if (len < target.nodeValue.length) target.splitText(len);
            const parent = target.parentNode;
            if (!parent) return;
            const span = document.createElement('span');
            span.className = 'dsr-bracket';
            parent.insertBefore(span, target);
            span.appendChild(target);
        }

        // 从右往左应用区间，保证同一文本节点内的偏移效
        function applyRanges(entries, ranges) {
            for (let i = ranges.length - 1; i >= 0; i--) {
                const range = ranges[i];
                for (let k = entries.length - 1; k >= 0; k--) {
                    const entry = entries[k];
                    if (entry.end <= range.start || entry.start > range.end) continue;
                    const start = Math.max(range.start, entry.start) - entry.start;
                    const end = Math.min(range.end, entry.end - 1) - entry.start;
                    wrapInNode(entry.node, start, end);
                }
            }
        }

        // 只还原本处理单元自己生成的 span
        function ownedSpans(scope) {
            return Array.from(scope.querySelectorAll('.dsr-bracket')).filter((span) => {
                return span.parentElement && findScope(span.parentElement) === scope;
            });
        }

        function unwrapAll(scope) {
            ownedSpans(scope).forEach((span) => {
                if (span.isConnected) span.replaceWith(...Array.from(span.childNodes));
            });
        }

        function processScope(scope) {
            if (!scope || !scope.isConnected) return;
            if (scope.closest(SKIP_SELECTOR)) return;
            if (!scope.closest('.ds-markdown')) return;

            // 开关关闭：把已有的括号 span 还原成纯文本
            if (!isBracketGray()) {
                if (ownedSpans(scope).length) unwrapAll(scope);
                scope.__dsrBracketSig = '';
                scope.__dsrBracketSpanCount = 0;
                return;
            }

            const found = collect(scope);
            const text = found.text;

            if (!BRACKET_RE.test(text)) {
                if (ownedSpans(scope).length) unwrapAll(scope);
                scope.__dsrBracketSig = '';
                scope.__dsrBracketSpanCount = 0;
                return;
            }

            // 文字没变、包裹结构也还在 → 直接跳过，避免自己的改动反复触发自身
            const spanCount = ownedSpans(scope).length;
            if (scope.__dsrBracketSig === text && scope.__dsrBracketSpanCount === spanCount) return;

            unwrapAll(scope);
            const fresh = collect(scope);
            if (!fresh.text) return;
            applyRanges(fresh.entries, findRanges(fresh.text));
            scope.__dsrBracketSig = fresh.text;
            scope.__dsrBracketSpanCount = ownedSpans(scope).length;
        }

        // 开关切换后：先接/断监听，再清缓存重算（关闭时会把已有 span 全部还原）
        function refresh() {
            syncObserver();
            document.querySelectorAll('.ds-markdown').forEach((block) => {
                const scopes = [block].concat(Array.from(block.querySelectorAll(SCOPE_SELECTOR)));
                scopes.forEach((scope) => {
                    scope.__dsrBracketSig = null;
                    scope.__dsrBracketSpanCount = -1;
                    processScope(scope);
                });
            });
        }
        refreshBrackets = refresh;

        const pending = new Set();
        let scheduled = false;

        function flush() {
            scheduled = false;
            const items = Array.from(pending);
            pending.clear();
            items.forEach(processScope);
        }

        function schedule() {
            if (scheduled) return;
            scheduled = true;
            // 合并同一帧内的多次流式更新，避免每条 token 都重排 DOM
            requestAnimationFrame(flush);
        }

        // 把发生变化的节点归到它所属的处理单元（新插入的子树则整体扫描一遍）
        function queueScopes(node) {
            if (!node || !node.isConnected) return;
            const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
            if (!el || typeof el.closest !== 'function') return;
            const scope = findScope(el);
            if (scope) pending.add(scope);
            if (node.nodeType === Node.ELEMENT_NODE && node.querySelectorAll) {
                node.querySelectorAll(SCOPE_SELECTOR).forEach((s) => pending.add(s));
            }
        }

        const mo = new MutationObserver((records) => {
            let dirty = false;
            for (const r of records) {
                if (r.type === 'characterData') {
                    queueScopes(r.target);
                    dirty = true;
                } else if (r.type === 'childList') {
                    r.addedNodes.forEach((n) => {
                        queueScopes(n);
                        dirty = true;
                    });
                }
            }
            if (dirty && pending.size) schedule();
        });

        const MO_OPTS = { childList: true, subtree: true, characterData: true };

        // 开关关闭时不监听 DOM（否则每次变动都要逐块 querySelectorAll，纯属白做功）
        function syncObserver() {
            if (document.body && isBracketGray()) mo.observe(document.body, MO_OPTS);
            else mo.disconnect();
        }

        function start() {
            syncObserver();
            if (!document.body || !isBracketGray()) return;
            queueScopes(document.body);
            if (pending.size) flush();
        }

        if (document.body) {
            start();
        } else {
            document.addEventListener('DOMContentLoaded', start, { once: true });
        }
    })();

    // ========== 行内代码点击复制功能 ==========
    function showToast(message) {
        const existing = document.querySelector('.ds-copy-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'ds-copy-toast';
        toast.innerHTML = `
            <div class="ds-copy-toast-icon">
                <svg viewBox="0 0 24 24">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    function isInlineCode(el) {
        if (el.tagName !== 'CODE') return false;
        if (el.closest('pre')) return false;
        if (el.closest('.md-code-block')) return false;
        if (el.closest('.md-code-block-banner-wrap')) return false;
        return true;
    }

    document.addEventListener('click', function (e) {
        const code = e.target.closest('code');
        if (code && isInlineCode(code)) {
            // 不 stopPropagation：那会吞掉 DeepSeek 自己的点击处理
            e.preventDefault();
            navigator.clipboard.writeText(code.textContent).then(() => {
                showToast('成功复制到剪贴板！');
            }).catch(() => {
                const textArea = document.createElement('textarea');
                textArea.value = code.textContent;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                showToast('成功复制到剪贴板！');
            });
        }
    }, true);

    // ========== 文字替换功能 ==========
    (function installTextReplacer() {
        'use strict';

        const RULES_KEY = 'dsr_text_replace_rules';
        const CFG_KEY = 'dsr_text_replace_config';
        const DEFAULT_CFG = { enabled: true, onlySpan: true, useRegex: false };

        // ---------- 存储 ----------
        function loadRules() {
            try {
                const arr = JSON.parse(localStorage.getItem(RULES_KEY));
                if (!Array.isArray(arr)) return [];
                // 兼容旧格式：to 为字符串时规范化为数组
                return arr.map((r) => {
                    if (r && typeof r === 'object' && typeof r.from === 'string') {
                        if (typeof r.to === 'string') r.to = [r.to];
                        if (!Array.isArray(r.to)) r.to = [];
                    }
                    return r;
                });
            } catch (e) { return []; }
        }
        function saveRules(rules) {
            try { localStorage.setItem(RULES_KEY, JSON.stringify(rules)); } catch (e) { /* ignore */ }
        }
        function loadCfg() {
            try {
                const c = JSON.parse(localStorage.getItem(CFG_KEY));
                return Object.assign({}, DEFAULT_CFG, c || {});
            } catch (e) { return Object.assign({}, DEFAULT_CFG); }
        }
        function saveCfg(cfg) {
            try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* ignore */ }
        }

        // ---------- 替换逻辑 ----------
        // 需要排除的区域：脚本自身 UI、输入框、代码/脚本、可编辑区。一次 closest 走完，不必分离多次
        const EXCLUDE_SELECTOR = '.dsr-replacer, .dsr-theme-picker, .dsr-acct-rows, .ds-copy-toast, [data-dsr-pf-name], script, style, noscript, textarea, input, select, option, [contenteditable="true"]';

        function isExcluded(el) {
            if (!el) return true;
            return typeof el.closest === 'function' && el.closest(EXCLUDE_SELECTOR) !== null;
        }

        // 本脚本自己写过的文本节点内容
        const selfWrites = new WeakMap();

        function applyRulesToTextNode(node, rules, cfg) {
            if (!node || node.nodeType !== Node.TEXT_NODE) return;
            let text = node.nodeValue;
            if (!text) return;
            for (const rule of rules) {
                if (!rule || !rule.from) continue;
                // 多个替换词：每个匹配位置随机选一个
                const tos = (Array.isArray(rule.to) ? rule.to : [rule.to]).filter((t) => t != null);
                if (!tos.length) continue;
                const pick = () => tos.length === 1 ? tos[0] : tos[Math.floor(Math.random() * tos.length)];
                try {
                    let next;
                    if (cfg.useRegex) {
                        next = text.replace(new RegExp(rule.from, 'g'), () => pick());
                    } else {
                        next = text.split(rule.from).map((part, i, arr) => i === arr.length - 1 ? part : part + pick()).join('');
                    }
                    if (next !== text) text = next;
                } catch (e) { /* 非法正则等，跳过该规则 */ }
            }
            // 只有净结果真的变了才写：多条规则互相抵消时不动 DOM，省掉一次无谓的
            // characterData 变更（MutationObserver 会看到它，还得靠 selfWrites 再挡一次）。
            // selfWrites 用来跳过自己在 MO 里听到的回声，否则替换词含原文本会自我触发
            if (text !== node.nodeValue) { node.nodeValue = text; selfWrites.set(node, text); }
        }

        // 一次解析出当前生效的配置与规则；不生效时返回 null
        function activeRules() {
            const cfg = loadCfg();
            const rules = loadRules().filter((r) => r && r.from && !r.disabled);
            return cfg.enabled && rules.length ? { cfg: cfg, rules: rules } : null;
        }

        function walkRoot(root, state) {
            if (!root) return;
            const s = state || activeRules();
            if (!s) return;
            const cfg = s.cfg;
            const rules = s.rules;

            // 文本节点直接处理
            if (root.nodeType === Node.TEXT_NODE) {
                const parent = root.parentElement;
                if (parent && !isExcluded(parent) && (!cfg.onlySpan || parent.tagName === 'SPAN')) {
                    applyRulesToTextNode(root, rules, cfg);
                }
                return;
            }
            if (root.nodeType !== Node.ELEMENT_NODE) return;
            if (isExcluded(root)) return;

            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode(node) {
                    const p = node.parentElement;
                    if (!p || isExcluded(p)) return NodeFilter.FILTER_REJECT;
                    if (cfg.onlySpan && p.tagName !== 'SPAN') return NodeFilter.FILTER_REJECT;
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach((n) => applyRulesToTextNode(n, rules, cfg));
        }

        // ---------- 监听 DOM 变化（DeepSeek 是动态渲染，消息会不断更新） ----------
        const pending = new Set();
        let queued = false;

        function flush() {
            queued = false;
            if (pending.size === 0) return;
            const s = activeRules();
            if (!s) { pending.clear(); return; }
            const items = Array.from(pending);
            pending.clear();
            items.forEach((root) => walkRoot(root, s));
        }
        function scheduleFlush() {
            if (queued) return;
            queued = true;
            // 用微任务调度：在浏览器绘制该帧之前完成替换，避免官方文字闪现
            Promise.resolve().then(flush);
        }

        const mo = new MutationObserver((records) => {
            let needs = false;
            for (const r of records) {
                if (r.type === 'characterData') {
                    if (selfWrites.get(r.target) === r.target.nodeValue) {
                        selfWrites.delete(r.target);
                        continue; // 自己刚写的，不再处理，避免自我循环
                    }
                    pending.add(r.target);
                    needs = true;
                } else if (r.type === 'childList') {
                    r.addedNodes.forEach((n) => { pending.add(n); needs = true; });
                }
            }
            if (needs) scheduleFlush();
        });

        // 功能关闭或没有规则时断开监听，省掉每次 DOM 变动的遍历
        const MO_OPTS = { childList: true, subtree: true, characterData: true };
        function syncObserver() {
            if (document.body && activeRules()) mo.observe(document.body, MO_OPTS);
            else mo.disconnect();
        }
        function refreshAll() {
            syncObserver();
            if (document.body) walkRoot(document.body);
        }

        // ---------- 样式 ----------
        const style = document.createElement('style');
        style.textContent = `
            .dsr-replacer-btn {
                position: fixed;
                top: var(--dsr-btn-top, 58px);
                right: var(--dsr-btn-right, 14px);
                width: 36px; height: 36px; border-radius: 50%;
                border: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.12));
                background: var(--dsw-alias-bg-layer-3, #ffffff);
                color: #000;
                cursor: pointer; display: flex; align-items: center; justify-content: center;
                box-shadow: 0 2px 10px rgba(0,0,0,.2);
                z-index: 2147483000; transition: transform .15s ease;
            }
            body[data-ds-dark-theme] .dsr-replacer-btn { color: #fff; }
            .dsr-replacer-btn:hover { transform: scale(1.08); }
            .dsr-replacer-btn svg { width: 18px; height: 18px; }
            .dsr-replacer-panel {
                position: fixed;
                right: var(--dsr-btn-right, 14px);
                top: calc(var(--dsr-btn-top, 58px) + 44px);
                width: 320px; max-height: 60vh; overflow: hidden;
                background: var(--dsw-alias-bg-layer-3, #ffffff);
                color: var(--dsw-alias-label-primary, #333);
                border: 1px solid var(--dsw-alias-border-l3, rgba(0,0,0,.14));
                border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.2);
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 13px; line-height: 1.5;
                z-index: 2147483000; display: none;
            }
            .dsr-replacer.open .dsr-replacer-panel { display: block; }
            .dsr-replacer-head {
                display: flex; align-items: center; justify-content: space-between;
                padding: 10px 14px; font-weight: 600;
                border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.08));
            }
            .dsr-replacer-close {
                border: none; background: transparent; color: inherit;
                font-size: 18px; line-height: 1; cursor: pointer; padding: 0 4px;
            }
            .dsr-replacer-switch {
                display: flex; align-items: center; gap: 6px;
                padding: 6px 14px; cursor: pointer; user-select: none;
            }
            .dsr-replacer-switch input { accent-color: var(--dsw-alias-brand-primary, #793f82); }
            .dsr-replacer-list {
                padding: 6px 10px; max-height: 220px; overflow-y: auto;
                scrollbar-width: none; -ms-overflow-style: none;
                border-top: 1px solid var(--dsw-alias-border-l1, rgba(0,0,0,.05)); margin-top: 4px;
            }
            .dsr-replacer-list::-webkit-scrollbar { display: none; width: 0; height: 0; }
            .dsr-replacer-empty { padding: 10px; text-align: center; opacity: .6; }
            .dsr-replacer-item {
                display: grid;
                grid-template-columns: auto minmax(0, 1fr) auto;
                align-items: start;
                gap: 4px 6px;
                padding: 6px 8px; border-radius: 8px; margin-bottom: 4px;
                background: var(--dsw-alias-bg-layer-2, #f5f5f5);
            }
            .dsr-replacer-item.disabled { opacity: .5; }
            .dsr-replacer-item .dsr-replacer-item-enable {
                grid-column: 1; grid-row: 1 / span 2;
                margin-top: 6px;
            }
            .dsr-replacer-item-from {
                grid-column: 2; grid-row: 1;
                min-width: 0; padding: 2px 6px; border-radius: 4px;
                background: var(--dsw-alias-bg-base, #fff); outline: none;
                overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                cursor: text;
            }
            .dsr-replacer-item-from:focus {
                box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary, #793f82);
                white-space: normal;
                overflow-wrap: break-word;
                text-overflow: clip;
            }
            .dsr-replacer-tos {
                grid-column: 2; grid-row: 2;
                display: flex; flex-direction: column; gap: 4px;
            }
            .dsr-replacer-to-row {
                display: flex; align-items: center; gap: 4px;
            }
            .dsr-replacer-to {
                flex: 1; min-width: 0; padding: 2px 6px; border-radius: 4px;
                background: var(--dsw-alias-bg-base, #fff); outline: none;
                overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                cursor: text;
            }
            .dsr-replacer-to:focus {
                box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary, #793f82);
                white-space: normal;
                overflow-wrap: break-word;
                text-overflow: clip;
            }
            .dsr-replacer-item-arrow { opacity: .6; flex-shrink: 0; font-size: 12px; }
            .dsr-replacer-del-to {
                border: none; background: transparent; color: inherit;
                opacity: .5; cursor: pointer; font-size: 13px; line-height: 1;
                flex-shrink: 0; padding: 0 3px;
            }
            .dsr-replacer-del-to:hover { opacity: 1; }
            .dsr-replacer-addto {
                align-self: flex-start;
                border: 1px dashed var(--dsw-alias-border-l3, rgba(0,0,0,.18));
                background: transparent; color: inherit; opacity: .7;
                border-radius: 6px; padding: 2px 8px; cursor: pointer;
                font-size: 12px; flex-shrink: 0;
            }
            .dsr-replacer-addto:hover { opacity: 1; }
            .dsr-replacer-item-del {
                grid-column: 3; grid-row: 1;
                border: none; background: transparent; color: inherit;
                opacity: .6; cursor: pointer; font-size: 14px;
                flex-shrink: 0; padding: 0 4px;
            }
            .dsr-replacer-item-del:hover { opacity: 1; }
            .dsr-replacer-add {
                display: flex; gap: 6px; padding: 10px 14px;
                border-top: 1px solid var(--dsw-alias-border-l2, rgba(0,0,0,.08));
            }
            .dsr-replacer-input {
                flex: 1; min-width: 0; padding: 5px 8px; border-radius: 6px;
                border: 1px solid var(--dsw-alias-border-l3, rgba(0,0,0,.16));
                background: var(--dsw-alias-bg-base, #fff); color: inherit; font-size: 13px; outline: none;
            }
            .dsr-replacer-input:focus { box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary, #793f82); }
            .dsr-replacer-addbtn {
                flex-shrink: 0; border: none; border-radius: 6px; padding: 5px 12px;
                background: var(--dsw-alias-brand-primary, #793f82);
                color: #fff; cursor: pointer; font-size: 13px;
            }
            .dsr-replacer-addbtn:hover { filter: brightness(1.1); }
            .dsr-replacer-hint { padding: 4px 14px 10px; font-size: 12px; opacity: .6; }
        `;
        document.head.appendChild(style);

        // ---------- 界面 ----------
        function buildUI() {
            if (document.querySelector('.dsr-replacer')) return;
            const cfg = loadCfg();

            const root = document.createElement('div');
            root.className = 'dsr-replacer';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dsr-replacer-btn';
            btn.title = '文字替换';
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                root.classList.toggle('open');
            });

            const panel = document.createElement('div');
            panel.className = 'dsr-replacer-panel';

            const head = document.createElement('div');
            head.className = 'dsr-replacer-head';
            const title = document.createElement('span');
            title.textContent = '文字替换';
            const close = document.createElement('button');
            close.type = 'button';
            close.className = 'dsr-replacer-close';
            close.textContent = '×';
            close.title = '关闭';
            close.addEventListener('click', () => root.classList.remove('open'));
            head.append(title, close);
            panel.appendChild(head);

            [
                { key: 'enabled', label: '启用替换' },
                { key: 'onlySpan', label: '仅替换 span 标签内的文字' },
                { key: 'useRegex', label: '将"原文本"视为正则表达式' },
            ].forEach(({ key, label }) => {
                const lab = document.createElement('label');
                lab.className = 'dsr-replacer-switch';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = !!cfg[key];
                cb.addEventListener('change', () => {
                    const c = loadCfg();
                    c[key] = cb.checked;
                    saveCfg(c);
                    refreshAll();
                });
                lab.append(cb, document.createTextNode(' ' + label));
                panel.appendChild(lab);
            });

            const list = document.createElement('div');
            list.className = 'dsr-replacer-list';
            panel.appendChild(list);

            const addRow = document.createElement('div');
            addRow.className = 'dsr-replacer-add';
            const fromInput = document.createElement('input');
            fromInput.type = 'text';
            fromInput.className = 'dsr-replacer-input';
            fromInput.placeholder = '原文本';
            const toInput = document.createElement('input');
            toInput.type = 'text';
            toInput.className = 'dsr-replacer-input';
            toInput.placeholder = '替换为';
            const addBtn = document.createElement('button');
            addBtn.type = 'button';
            addBtn.className = 'dsr-replacer-addbtn';
            addBtn.textContent = '添加';
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const from = fromInput.value.trim();
                if (!from) { fromInput.focus(); return; }
                const rules = loadRules();
                rules.push({ from: from, to: [toInput.value], disabled: false });
                saveRules(rules);
                fromInput.value = '';
                toInput.value = '';
                renderRules();
                refreshAll();
            });
            // 在输入框里按 Enter 也可以直接添加规则
            const addOnEnter = (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addBtn.click();
                }
            };
            fromInput.addEventListener('keydown', addOnEnter);
            toInput.addEventListener('keydown', addOnEnter);
            addRow.append(fromInput, toInput, addBtn);
            panel.appendChild(addRow);

            const hint = document.createElement('div');
            hint.className = 'dsr-replacer-hint';
            hint.textContent = '提示：替换文本请勿包含原文本，避免无限循环。';
            panel.appendChild(hint);

            root.append(btn, panel);
            document.body.appendChild(root);

            // 让笔按钮跟随主题按钮（dsr-theme-btn）正下方
            function positionBtn() {
                if (!btn.isConnected) return;
                const themeBtn = document.querySelector('.dsr-theme-btn');
                if (!themeBtn) return;
                const rect = themeBtn.getBoundingClientRect();
                const gap = 8;
                root.style.setProperty('--dsr-btn-right', Math.max(8, Math.round(window.innerWidth - rect.right)) + 'px');
                root.style.setProperty('--dsr-btn-top', Math.round(rect.bottom + gap) + 'px');
            }
            positionBtn();
            window.addEventListener('resize', positionBtn);
            // 主题按钮若稍后出现（如被框架重新渲染），延迟重试
            setTimeout(positionBtn, 500);
            setTimeout(positionBtn, 2000);

            // 主题菜单展开时，临时隐藏笔按钮，避免遮挡
            const themePicker = document.querySelector('.dsr-theme-picker');
            if (themePicker) {
                const syncVisibility = () => {
                    btn.style.visibility = themePicker.classList.contains('open') ? 'hidden' : '';
                };
                syncVisibility();
                new MutationObserver(syncVisibility).observe(themePicker, {
                    attributes: true, attributeFilter: ['class']
                });
            }

            function renderRules() {
                list.innerHTML = '';
                const rules = loadRules();
                if (rules.length === 0) {
                    const empty = document.createElement('div');
                    empty.className = 'dsr-replacer-empty';
                    empty.textContent = '暂无规则，请在下方添加';
                    list.appendChild(empty);
                    return;
                }
                rules.forEach((rule, idx) => {
                    list.appendChild(createRuleItem(rule, idx));
                });
            }

            // 创建单个规则条目：原文本 + 多个替换词（可增删）
            function createRuleItem(rule, idx) {
                const item = document.createElement('div');
                item.className = 'dsr-replacer-item' + (rule.disabled ? ' disabled' : '');

                const enable = document.createElement('input');
                enable.type = 'checkbox';
                enable.className = 'dsr-replacer-item-enable';
                enable.checked = !rule.disabled;
                enable.title = '启用/禁用此规则';
                enable.addEventListener('change', () => {
                    const rs = loadRules();
                    rs[idx].disabled = !enable.checked;
                    saveRules(rs);
                    item.classList.toggle('disabled', rs[idx].disabled);
                    refreshAll();
                });

                const fromSpan = document.createElement('span');
                fromSpan.className = 'dsr-replacer-item-from';
                fromSpan.textContent = rule.from;
                fromSpan.contentEditable = 'true';
                fromSpan.spellcheck = false;
                fromSpan.title = '点击编辑，回车保存';
                fromSpan.addEventListener('blur', () => {
                    const rs = loadRules();
                    const v = fromSpan.textContent.trim();
                    if (v) { rs[idx].from = v; saveRules(rs); refreshAll(); }
                    else { renderRules(); }
                });
                // 回车保存
                fromSpan.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        fromSpan.blur();
                    }
                });

                // 替换词列表（可多个，随机生效）
                const tosWrap = document.createElement('div');
                tosWrap.className = 'dsr-replacer-tos';

                function renderTos() {
                    tosWrap.innerHTML = '';
                    const rs = loadRules();
                    if (!Array.isArray(rs[idx].to)) rs[idx].to = [rs[idx].to || ''];
                    const tos = rs[idx].to;
                    if (tos.length === 0) tos.push('');
                    tos.forEach((t, ti) => {
                        const row = document.createElement('div');
                        row.className = 'dsr-replacer-to-row';

                        const arrow = document.createElement('span');
                        arrow.className = 'dsr-replacer-item-arrow';
                        arrow.textContent = '→';

                        const toSpan = document.createElement('span');
                        toSpan.className = 'dsr-replacer-to';
                        toSpan.textContent = t;
                        toSpan.contentEditable = 'true';
                        toSpan.spellcheck = false;
                        toSpan.title = '点击编辑，回车保存';
                        toSpan.addEventListener('blur', () => {
                            const r2 = loadRules();
                            if (!Array.isArray(r2[idx].to)) r2[idx].to = [];
                            r2[idx].to[ti] = toSpan.textContent;
                            saveRules(r2);
                            refreshAll();
                        });
                        toSpan.addEventListener('keydown', (e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                toSpan.blur();
                            }
                        });

                        const delTo = document.createElement('button');
                        delTo.type = 'button';
                        delTo.className = 'dsr-replacer-del-to';
                        delTo.textContent = '×';
                        delTo.title = '删除这个替换词';
                        delTo.addEventListener('click', (e) => {
                            e.stopPropagation();
                            const r2 = loadRules();
                            if (!Array.isArray(r2[idx].to)) r2[idx].to = [];
                            r2[idx].to.splice(ti, 1);
                            if (r2[idx].to.length === 0) r2[idx].to.push('');
                            saveRules(r2);
                            renderTos();
                            refreshAll();
                        });

                        row.append(arrow, toSpan, delTo);
                        tosWrap.appendChild(row);
                    });

                    const addTo = document.createElement('button');
                    addTo.type = 'button';
                    addTo.className = 'dsr-replacer-addto';
                    addTo.textContent = '+ 添加替换';
                    addTo.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const r2 = loadRules();
                        if (!Array.isArray(r2[idx].to)) r2[idx].to = [];
                        r2[idx].to.push('');
                        saveRules(r2);
                        renderTos();
                        const rows = tosWrap.querySelectorAll('.dsr-replacer-to');
                        if (rows.length) rows[rows.length - 1].focus();
                    });
                    tosWrap.appendChild(addTo);
                }
                renderTos();

                const del = document.createElement('button');
                del.type = 'button';
                del.className = 'dsr-replacer-item-del';
                del.textContent = '×';
                del.title = '删除规则';
                del.addEventListener('click', (e) => {
                    e.stopPropagation(); // 防止点击后列表重建导致面板误关闭
                    const rs = loadRules();
                    rs.splice(idx, 1);
                    saveRules(rs);
                    renderRules();
                    refreshAll();
                });

                item.append(enable, fromSpan, tosWrap, del);
                return item;
            }
            renderRules();

            // 用 mousedown 判定点击外部：拖选文字时 mouseup 可能在面板外，
            // 用 click 会误判为点击外部导致面板关闭；mousedown 在面板内按下则不会关闭
            document.addEventListener('mousedown', (e) => {
                if (!root.contains(e.target)) root.classList.remove('open');
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') root.classList.remove('open');
            });
        }

        // ---------- 启动 ----------
        function start() {
            syncObserver();
            walkRoot(document.body); // 页面现有内容立即应用
            buildUI();
        }
        if (document.body) {
            start();
        } else {
            document.addEventListener('DOMContentLoaded', start, { once: true });
        }
    })();

    // ====================================================================
    // 自定义背景图模块（自包含，与上游主题/文字替换逻辑完全解耦）
    // --------------------------------------------------------------------
    // 合并指南：本块是整份脚本里唯一与「背景图」有关的代码。上游脚本更新后，
    //   只需把本块原样搬到新版本最外层 IIFE 结束前即可，无需改动任何上游函数。
    // 设计要点：
    //   1. 自有 <style> 元素，不复用主 style —— 主题切换不会冲掉它；
    //   2. UI 直接挂载到已有的 .dsr-theme-menu —— 不修改 createThemePicker；
    //   3. 面板配色一律走 CSS 变量 var(--dsw-alias-*) —— 深浅色自动跟随；
    //   4. 垫底色沿用 body 自身的主题背景（传播到 canvas）—— 不依赖 THEMES。
    // ====================================================================
    (function installBackgroundImage() {
        'use strict';

        const BG_CFG_KEY = 'dsr_bg_image';
        const BG_CFG_DEFAULT = {
            opacity: 100,
            blur: 0,
            fit: 'cover',              // cover / contain / auto / tile
            position: 'center center', // 九宫格位置
            flipX: false,
            flipY: false,
            hidden: false,             // true = 保留图片但关闭页面背景显示
        };

        // 任何要拼进 CSS 的值都必须走白名单，绝不能把 localStorage 里的任意字符串直接塞进样式
        const FIT_VALUES = ['cover', 'contain', 'auto', 'tile'];
        const POSITION_VALUES = [
            'left top', 'center top', 'right top',
            'left center', 'center center', 'right center',
            'left bottom', 'center bottom', 'right bottom',
        ];
        const FIT_LABELS = { cover: '裁切铺满', contain: '完整显示', auto: '原尺寸', tile: '平铺' };
        const POS_LABELS = {
            'left top': '左上', 'center top': '上中', 'right top': '右上',
            'left center': '左中', 'center center': '居中', 'right center': '右中',
            'left bottom': '左下', 'center bottom': '下中', 'right bottom': '右下',
        };

        const LEGACY_BG_KEY = 'dsr_custom_bg';   // 旧版「背景色」用过的键，仅迁移滑块值
        const IDB_NAME = 'dsr_bg_store';
        const IDB_STORE = 'files';
        const IDB_KEY = 'image';
        const BG_HAS_KEY = 'dsr_bg_has_image';

        // 落盘前的体积/边长上限：IndexedDB 比 localStorage 能装，但浏览器仍可能清理，
        // 移动端解码 4K 图也吃内存。超限就先压缩再存（见 normalizeImage）。
        const MAX_STORE_BYTES = 12 * 1024 * 1024;
        const MAX_EDGE = 2560;

        // 当前图片的 objectURL；为空表示「没有自定义背景图，跟随主题」
        let bgImageUrl = '';
        // 图片异步恢复后刷新缩略图/滑块的回调，由 UI 装配时填入
        let bgSyncUI = null;

        function clampNumber(value, min, max, fallback) {
            const n = typeof value === 'number' ? value : Number(value);
            if (!Number.isFinite(n)) return fallback;
            return Math.max(min, Math.min(max, n));
        }

        function pickEnum(value, allowed, fallback) {
            return allowed.indexOf(value) !== -1 ? value : fallback;
        }

        function toBool(value) {
            return value === true || value === 1 || value === '1' || value === 'true';
        }

        // 把任意来源的配置规整成合法值：数值夹紧、枚举走白名单、布尔归一
        function normalizeCfg(src, fromLegacy) {
            const obj = src || {};
            return {
                opacity: clampNumber(fromLegacy ? obj.alpha : obj.opacity, 0, 100, BG_CFG_DEFAULT.opacity),
                blur: clampNumber(obj.blur, 0, 30, BG_CFG_DEFAULT.blur),
                fit: pickEnum(obj.fit, FIT_VALUES, BG_CFG_DEFAULT.fit),
                position: pickEnum(obj.position, POSITION_VALUES, BG_CFG_DEFAULT.position),
                flipX: toBool(obj.flipX),
                flipY: toBool(obj.flipY),
                hidden: toBool(obj.hidden),
            };
        }

        function getBgCfg() {
            try {
                const raw = localStorage.getItem(BG_CFG_KEY);
                if (raw) return normalizeCfg(JSON.parse(raw), false);
                // 旧版「背景色」只存过 alpha/blur，迁移一次滑块数值，省得用户重调
                const legacyRaw = localStorage.getItem(LEGACY_BG_KEY);
                if (legacyRaw) return normalizeCfg(JSON.parse(legacyRaw), true);
            } catch (e) { /* ignore */ }
            return Object.assign({}, BG_CFG_DEFAULT);
        }

        function saveBgCfg(patch) {
            const next = normalizeCfg(Object.assign(getBgCfg(), patch || {}), false);
            try { localStorage.setItem(BG_CFG_KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
            return next;
        }

        // ---------- IndexedDB：只存一个 Blob ----------
        function openBgDB() {
            return new Promise((resolve, reject) => {
                let req;
                try { req = indexedDB.open(IDB_NAME, 1); }
                catch (e) { reject(e); return; }
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || new Error('indexedDB open failed'));
            });
        }

        function idbRun(mode, act) {
            return openBgDB().then((db) => new Promise((resolve, reject) => {
                let tx;
                try { tx = db.transaction(IDB_STORE, mode); }
                catch (e) { db.close(); reject(e); return; }
                const store = tx.objectStore(IDB_STORE);
                let result;
                try {
                    const req = act(store);
                    if (req) req.onsuccess = () => { result = req.result; };
                } catch (e) {
                    // act 抛错时事务已创建，显式中止，避免留下一个空提交的事务
                    try { tx.abort(); } catch (e2) { /* ignore */ }
                    db.close();
                    reject(e);
                    return;
                }
                tx.oncomplete = () => { db.close(); resolve(result); };
                // tx.error 可能为 null，reject(null) 会让调用方 catch 到 null，补一个真实 Error
                tx.onerror = () => { db.close(); reject(tx.error || new Error('idb transaction error')); };
                tx.onabort = () => { db.close(); reject(tx.error || new Error('idb transaction aborted')); };
            }));
        }

        function dbGetImage() { return idbRun('readonly', (s) => s.get(IDB_KEY)); }
        function dbPutImage(blob) { return idbRun('readwrite', (s) => s.put(blob, IDB_KEY)); }
        function dbDelImage() { return idbRun('readwrite', (s) => s.delete(IDB_KEY)); }

        function markHasImage(has) {
            try {
                if (has) localStorage.setItem(BG_HAS_KEY, '1');
                else localStorage.removeItem(BG_HAS_KEY);
            } catch (e) { /* ignore */ }
        }

        // 名字直说语义：返回 true 只代表「可能存过图片，值得去 IndexedDB 查一次」，
        // 不代表真的存在。localStorage 读不到（无痕/被禁用）时保守返回 true，
        // 由恢复流程自己去确认；查不到就顺手清掉标记。
        function mayHaveStoredImage() {
            try { return localStorage.getItem(BG_HAS_KEY) === '1'; }
            catch (e) { return true; }
        }

        // 换图时释放旧的 objectURL，否则每换一张漏一份内存
        function setBgImageUrl(url) {
            const old = bgImageUrl;
            bgImageUrl = url || '';
            if (old && old !== bgImageUrl) {
                try { URL.revokeObjectURL(old); } catch (e) { /* ignore */ }
            }
        }

        // 上传图过大/过长时，等比压到 MAX_EDGE 内并优先转 WebP（保留透明），
        // 失败则原样返回。小图完全不处理，无损。
        function normalizeImage(file) {
            if (file.size <= MAX_STORE_BYTES || typeof createImageBitmap !== 'function') {
                return Promise.resolve(file);
            }
            return createImageBitmap(file).then((bmp) => {
                const longest = Math.max(bmp.width, bmp.height);
                const scale = Math.min(1, MAX_EDGE / longest);
                const w = Math.max(1, Math.round(bmp.width * scale));
                const h = Math.max(1, Math.round(bmp.height * scale));
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) { if (bmp.close) bmp.close(); return file; }
                ctx.drawImage(bmp, 0, 0, w, h);
                if (bmp.close) bmp.close();
                return new Promise((resolve) => {
                    if (typeof canvas.toBlob !== 'function') { resolve(file); return; }
                    canvas.toBlob((blob) => resolve(blob || file), 'image/webp', 0.9);
                });
            }).catch(() => file);
        }

        // ---------- 自有 style：面板样式常驻，图片层只在有图时注入 ----------
        const bgStyle = document.createElement('style');
        bgStyle.id = 'dsr-bg-image-style';
        document.head.appendChild(bgStyle);

        // 缩放模式 -> background-size / repeat
        function sizeDecl(fit) {
            switch (fit) {
                case 'contain': return 'background-size: contain; background-repeat: no-repeat;';
                case 'auto': return 'background-size: auto; background-repeat: no-repeat;';
                case 'tile': return 'background-size: auto; background-repeat: repeat;';
                default: return 'background-size: cover; background-repeat: no-repeat;';
            }
        }

        function buildBgCSS() {
            const cfg = getBgCfg();
            const blur = clampNumber(cfg.blur, 0, 30, 0);
            const opacity = clampNumber(cfg.opacity, 0, 100, 100) / 100;
            const spread = blur > 0 ? Math.ceil(blur * 2 + 6) : 0; // 模糊向外扩散，层要外扩
            const has = !!bgImageUrl && !cfg.hidden;
            const fit = pickEnum(cfg.fit, FIT_VALUES, 'cover');
            const position = pickEnum(cfg.position, POSITION_VALUES, 'center center');

            const transforms = [];
            if (cfg.flipX) transforms.push('scaleX(-1)');
            if (cfg.flipY) transforms.push('scaleY(-1)');
            const transformDecl = transforms.length ? `transform: ${transforms.join(' ')};` : '';

            // 图片层 + 容器让位：仅在有图时生成。
            // body 自身的主题背景色作为垫底（传播到 canvas），半透明图片混到其上，
            // 于是「调低不透明度」= 图片往主题色淡出，而不是往浏览器白底淡出。
            const pictureCSS = has ? `
            html, #root, #root > div,
            .b8812f16,
            body[data-ds-dark-theme] .b8812f16 {
                background: transparent !important;
            }
            body, body[data-ds-dark-theme] {
                --dsw-alias-bg-base: transparent;
                --dsw-alias-bg-layer-1: transparent;
                --dsw-specific-sidebar-fill: transparent;
            }
            /* 侧边栏容器/滚动区透明，避免折叠栏、历史骨架露出主题底色 */
            ._6ffc3c9,
            .dc04ec1d ._6ffc3c9,
            .dc04ec1d,
            .dc04ec1d .b8812f16,
            body[data-ds-dark-theme] .dc04ec1d .b8812f16,
            .dc04ec1d ._3586175,
            .dc04ec1d ._6d215eb,
            .dc04ec1d .ds-scroll-area,
            .dc04ec1d .ds-scroll-area__content,
            .dc04ec1d .ds-scroll-area__gutters {
                background: transparent !important;
                background-color: transparent !important;
            }
            ._6ffc3c9,
            .dc04ec1d ._6ffc3c9,
            .dc04ec1d,
            .dc04ec1d .b8812f16,
            .dc04ec1d ._3586175,
            .dc04ec1d ._6d215eb,
            .dc04ec1d .ds-scroll-area,
            .dc04ec1d .ds-scroll-area__content,
            .dc04ec1d .ds-scroll-area__gutters {
                --dsw-specific-sidebar-fill: transparent !important;
            }
            /* 聊天输入框是否透明交给「输入框透明」开关决定：
               之前这里写死成透明，只要设了背景图，开关就永远没有效果 */
            ${isInputTransparent() ? `
            ._77cefa5 {
                background: transparent !important;
                background-color: transparent !important;
                -webkit-backdrop-filter: none;
                backdrop-filter: none;
            }` : ''}
            /* 开启新对话按钮透明，保留胶囊轮廓/高光 */
            ._5a8ac7a {
                background: transparent !important;
                background-color: transparent !important;
            }
            /* 系统设置弹窗：磨砂玻璃，保留边框与阴影 */
            .ds-modal-content:has(.d316d158) {
                --dsl-modal-content-color: transparent;
                background:
                    linear-gradient(180deg,
                        color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, transparent) 0%,
                        color-mix(in srgb, var(--dsw-alias-bg-layer-2) 35%, transparent) 100%) !important;
                background-color: transparent !important;
                -webkit-backdrop-filter: blur(12px) saturate(1.12);
                backdrop-filter: blur(12px) saturate(1.12);
                box-shadow:
                    inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-border-inverted) 55%, transparent),
                    0 24px 70px rgba(0, 0, 0, .28) !important;
            }
            body::after {
                content: "";
                position: fixed;
                inset: -${spread}px;
                z-index: -1;
                background-image: url("${bgImageUrl}");
                ${sizeDecl(fit)}
                background-position: ${position};
                ${transformDecl}
                opacity: ${Math.round(opacity * 1000) / 1000};
                filter: blur(${blur}px);
                pointer-events: none;
            }` : '';

            return `
            /* 主题面板增高并可滚动，容纳背景设置区块 */
            .dsr-theme-menu { max-height: 72vh; overflow-y: auto; scrollbar-width: thin; }

            /* ===== 背景设置区块（配色走主题变量，深浅色自动跟随） ===== */
            .dsr-bg-box { display:flex; flex-direction:column; gap:6px; padding:4px 12px 10px; font-size:12px; line-height:1.4; }
            .dsr-bg-title { font-size:11px; letter-spacing:0.04em; opacity:0.5; padding-bottom:2px; }
            .dsr-bg-row { display:flex; align-items:center; gap:8px; white-space:nowrap; }
            .dsr-bg-label { flex:0 0 48px; opacity:0.8; }
            .dsr-bg-thumb { flex:0 0 30px; position:relative; width:30px; height:22px; border:1px solid var(--dsw-alias-border-l2); border-radius:5px; background-color:var(--dsw-alias-bg-layer-2); background-size:cover; background-position:center; background-repeat:no-repeat; background-origin:border-box; box-sizing:border-box; overflow:hidden; }
            .dsr-bg-thumb.is-empty { border-style:dashed; opacity:0.6; }
            /* 悬停/隐藏态遮罩：仅在有图时变暗 */
            .dsr-bg-thumb:not(.is-empty)::before { content:""; position:absolute; inset:0; background:rgba(0,0,0,0.55); opacity:0; transition:opacity .16s ease; pointer-events:none; }
            .dsr-bg-thumb:not(.is-empty):hover::before,
            .dsr-bg-thumb.is-hidden::before { opacity:1; }
            /* 缩略图上的睁眼/闭眼切换按钮：悬停或已隐藏时可见 */
            .dsr-bg-eye { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:0; border:0; background:transparent; color:#fff; cursor:pointer; opacity:0; transition:opacity .16s ease; }
            .dsr-bg-thumb:not(.is-empty):hover .dsr-bg-eye,
            .dsr-bg-thumb.is-hidden .dsr-bg-eye,
            .dsr-bg-eye:focus-visible { opacity:1; }
            .dsr-bg-eye:focus-visible { outline:1px solid rgba(255,255,255,0.85); outline-offset:-2px; }
            .dsr-bg-eye svg { width:13px; height:13px; display:block; filter:drop-shadow(0 1px 2px rgba(0,0,0,0.55)); }
            .dsr-bg-eye .dsr-eye-off { display:none; }
            .dsr-bg-thumb.is-hidden .dsr-bg-eye .dsr-eye-on { display:none; }
            .dsr-bg-thumb.is-hidden .dsr-bg-eye .dsr-eye-off { display:block; }
            .dsr-bg-thumb.is-empty .dsr-bg-eye { display:none; }
            /* 触屏无 hover：图标常显，保证可点击 */
            @media (hover: none) {
                .dsr-bg-eye { opacity:1; }
                .dsr-bg-eye svg { background:rgba(0,0,0,0.35); border-radius:50%; padding:2px; box-sizing:content-box; }
            }
            .dsr-bg-pick, .dsr-bg-reset { padding:2px 8px; border:1px solid var(--dsw-alias-border-l2); border-radius:5px; background:transparent; color:inherit; font-size:11px; line-height:1.7; cursor:pointer; opacity:0.78; white-space:nowrap; }
            .dsr-bg-pick { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; }
            .dsr-bg-reset { margin-left:auto; }
            .dsr-bg-pick:hover, .dsr-bg-reset:hover { opacity:1; }
            .dsr-bg-select { flex:1; min-width:0; padding:2px 4px; border:1px solid var(--dsw-alias-border-l2); border-radius:5px; background:transparent; color:inherit; font-size:11px; line-height:1.6; cursor:pointer; }
            .dsr-bg-grid { display:grid; grid-template-columns:repeat(3,16px); grid-template-rows:repeat(3,16px); gap:2px; }
            .dsr-bg-cell { width:16px; height:16px; padding:0; border:1px solid var(--dsw-alias-border-l2); border-radius:3px; background:transparent; cursor:pointer; opacity:0.45; }
            .dsr-bg-cell:hover { opacity:0.8; }
            .dsr-bg-cell.active { opacity:1; outline:1px solid var(--dsw-alias-brand-primary); outline-offset:-1px; }
            .dsr-bg-toggle { padding:2px 6px; border:1px solid var(--dsw-alias-border-l2); border-radius:5px; background:transparent; color:inherit; font-size:11px; line-height:1.7; cursor:pointer; opacity:0.62; }
            .dsr-bg-toggle:hover { opacity:0.9; }
            .dsr-bg-toggle[aria-pressed="true"] { opacity:1; border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
            .dsr-bg-select[disabled], .dsr-bg-toggle[disabled], .dsr-bg-cell[disabled],
            .dsr-bg-reset[disabled] { cursor:default; opacity:0.35; }
            .dsr-bg-range { flex:1; min-width:56px; accent-color:var(--dsw-alias-brand-primary); cursor:pointer; }
            .dsr-bg-val { flex:0 0 36px; text-align:right; opacity:0.7; font-variant-numeric:tabular-nums; }
            .dsr-bg-note { font-size:11px; line-height:1.4; opacity:0.5; white-space:normal; }
            .dsr-bg-box.is-default .dsr-bg-range { opacity:0.55; }
            .dsr-bg-box.is-default .dsr-bg-val { opacity:0.45; }
            ${pictureCSS}
            `;
        }

        function rebuild() { bgStyle.textContent = buildBgCSS(); }
        // 供「输入框透明」开关调用：背景图那份 CSS 里有一段随开关变化的规则
        refreshBgCss = rebuild;

        // 拖滑块会连续触发，合并成一次刷新；带兜底定时器防 rAF 被后台节流
        let rebuildPending = false;
        function scheduleRebuild() {
            if (rebuildPending) return;
            rebuildPending = true;
            let done = false;
            const run = () => {
                if (done) return;
                done = true; rebuildPending = false; rebuild();
            };
            requestAnimationFrame(run);
            setTimeout(run, 150);
        }

        // ---------- UI：挂载到已有主题面板 ----------
        function mountUI(menu) {
            const divider = document.createElement('div');
            divider.className = 'dsr-theme-divider';
            menu.appendChild(divider);

            const box = document.createElement('div');
            box.className = 'dsr-bg-box';
            const title = document.createElement('div');
            title.className = 'dsr-bg-title';
            title.textContent = '背景图';
            box.appendChild(title);

            const initial = getBgCfg();

            // 选图行：缩略图 + 选择图片 + 移除
            const imgRow = document.createElement('div');
            imgRow.className = 'dsr-bg-row';
            const thumb = document.createElement('div');
            thumb.className = 'dsr-bg-thumb is-empty';
            thumb.title = '当前背景图';
            // 缩略图上的显隐切换：睁眼 = 背景正在显示，闭眼 = 背景已关闭
            const eyeBtn = document.createElement('button');
            eyeBtn.type = 'button';
            eyeBtn.className = 'dsr-bg-eye';
            eyeBtn.title = '隐藏背景图';
            eyeBtn.setAttribute('aria-label', '隐藏背景图');
            eyeBtn.innerHTML = `
                <svg class="dsr-eye-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg class="dsr-eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>`;
            thumb.appendChild(eyeBtn);
            const pickBtn = document.createElement('button');
            pickBtn.type = 'button';
            pickBtn.className = 'dsr-bg-pick';
            pickBtn.textContent = '选择图片';
            pickBtn.title = '从本地选一张图作为页面背景';
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.style.display = 'none';
            fileInput.setAttribute('aria-hidden', 'true');
            fileInput.tabIndex = -1;
            const resetBtn = document.createElement('button');
            resetBtn.type = 'button';
            resetBtn.className = 'dsr-bg-reset';
            resetBtn.textContent = '移除';
            resetBtn.title = '删除背景图，恢复主题原底色';
            imgRow.append(thumb, pickBtn, resetBtn, fileInput);
            box.appendChild(imgRow);

            // 不透明度行
            const opacityRow = document.createElement('div');
            opacityRow.className = 'dsr-bg-row';
            const opacityLabel = document.createElement('span');
            opacityLabel.className = 'dsr-bg-label';
            opacityLabel.textContent = '不透明度';
            const opacityInput = document.createElement('input');
            opacityInput.type = 'range';
            opacityInput.min = '0';
            opacityInput.max = '100';
            opacityInput.step = '1';
            opacityInput.className = 'dsr-bg-range';
            opacityInput.value = String(initial.opacity);
            opacityInput.title = '背景图的不透明度，越低主题底色透出越多';
            opacityInput.setAttribute('aria-label', '背景图不透明度');
            const opacityVal = document.createElement('span');
            opacityVal.className = 'dsr-bg-val';
            opacityVal.textContent = initial.opacity + '%';
            opacityRow.append(opacityLabel, opacityInput, opacityVal);
            box.appendChild(opacityRow);

            // 模糊行
            const blurRow = document.createElement('div');
            blurRow.className = 'dsr-bg-row';
            const blurLabel = document.createElement('span');
            blurLabel.className = 'dsr-bg-label';
            blurLabel.textContent = '模糊值';
            const blurInput = document.createElement('input');
            blurInput.type = 'range';
            blurInput.min = '0';
            blurInput.max = '30';
            blurInput.step = '1';
            blurInput.className = 'dsr-bg-range';
            blurInput.value = String(initial.blur);
            blurInput.title = '背景图的高斯模糊半径';
            blurInput.setAttribute('aria-label', '背景图模糊值');
            const blurVal = document.createElement('span');
            blurVal.className = 'dsr-bg-val';
            blurVal.textContent = initial.blur + 'px';
            blurRow.append(blurLabel, blurInput, blurVal);
            box.appendChild(blurRow);

            // 缩放模式行
            const fitRow = document.createElement('div');
            fitRow.className = 'dsr-bg-row';
            const fitLabel = document.createElement('span');
            fitLabel.className = 'dsr-bg-label';
            fitLabel.textContent = '缩放';
            const fitSelect = document.createElement('select');
            fitSelect.className = 'dsr-bg-select';
            fitSelect.title = '背景图的铺放方式';
            fitSelect.setAttribute('aria-label', '背景图缩放模式');
            FIT_VALUES.forEach((v) => {
                const opt = document.createElement('option');
                opt.value = v;
                opt.textContent = FIT_LABELS[v];
                fitSelect.appendChild(opt);
            });
            fitSelect.value = initial.fit;
            fitRow.append(fitLabel, fitSelect);
            box.appendChild(fitRow);

            // 位置行：九宫格 + 两个翻转开关
            const posRow = document.createElement('div');
            posRow.className = 'dsr-bg-row';
            const posLabel = document.createElement('span');
            posLabel.className = 'dsr-bg-label';
            posLabel.textContent = '位置';
            const grid = document.createElement('div');
            grid.className = 'dsr-bg-grid';
            const posButtons = POSITION_VALUES.map((pos) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'dsr-bg-cell';
                b.dataset.pos = pos;
                b.title = POS_LABELS[pos];
                b.setAttribute('aria-label', '背景位置：' + POS_LABELS[pos]);
                grid.appendChild(b);
                return b;
            });
            const flipXBtn = document.createElement('button');
            flipXBtn.type = 'button';
            flipXBtn.className = 'dsr-bg-toggle';
            flipXBtn.textContent = '水平翻转';
            flipXBtn.title = '水平翻转';
            flipXBtn.setAttribute('aria-pressed', 'false');
            const flipYBtn = document.createElement('button');
            flipYBtn.type = 'button';
            flipYBtn.className = 'dsr-bg-toggle';
            flipYBtn.textContent = '垂直翻转';
            flipYBtn.title = '垂直翻转';
            flipYBtn.setAttribute('aria-pressed', 'false');
            posRow.append(posLabel, grid, flipXBtn, flipYBtn);
            box.appendChild(posRow);

            const note = document.createElement('div');
            note.className = 'dsr-bg-note';
            box.appendChild(note);
            menu.appendChild(box);

            // 面板内交互全部落在 box 里：这里统一止住冒泡，避免被 document 判成「点击外部」而收起。
            // 用委托而不是逐个控件挂，才能覆盖之后新增的 select / 九宫格 / 翻转按钮。
            ['click', 'mousedown', 'pointerdown', 'touchstart'].forEach((type) => {
                box.addEventListener(type, (e) => e.stopPropagation());
            });

            function syncUI() {
                const cfg = getBgCfg();
                const has = !!bgImageUrl;
                const isHidden = has && cfg.hidden;
                box.classList.toggle('is-default', !has);
                thumb.classList.toggle('is-empty', !has);
                thumb.classList.toggle('is-hidden', isHidden);
                thumb.style.backgroundImage = has ? `url("${bgImageUrl}")` : '';
                eyeBtn.disabled = !has;
                eyeBtn.title = isHidden ? '显示背景图' : '隐藏背景图';
                eyeBtn.setAttribute('aria-label', isHidden ? '显示背景图' : '隐藏背景图');
                opacityInput.value = String(cfg.opacity);
                opacityVal.textContent = Math.round(cfg.opacity) + '%';
                blurInput.value = String(cfg.blur);
                blurVal.textContent = Math.round(cfg.blur) + 'px';
                fitSelect.value = cfg.fit;
                posButtons.forEach((b) => b.classList.toggle('active', b.dataset.pos === cfg.position));
                flipXBtn.setAttribute('aria-pressed', cfg.flipX ? 'true' : 'false');
                flipYBtn.setAttribute('aria-pressed', cfg.flipY ? 'true' : 'false');
                // 没图时这些选项无意义，直接禁用（视觉变淡 + 真正不可聚焦）
                fitSelect.disabled = !has;
                posButtons.forEach((b) => { b.disabled = !has; });
                flipXBtn.disabled = !has;
                flipYBtn.disabled = !has;
                resetBtn.disabled = !has;
                note.textContent = has
                    ? (isHidden
                        ? '背景图已隐藏，页面恢复主题底色；点击缩略图上的眼睛图标可重新显示'
                        : '当前：' + FIT_LABELS[cfg.fit] + '；不透明度越低主题底色透出越多')
                    : '未选图片时背景跟随主题，支持 jpg / png / webp / gif';
            }
            bgSyncUI = syncUI;
            syncUI();

            // 点击缩略图上的眼睛：只切换「页面是否显示背景图」，图片本身仍保留在 IndexedDB
            eyeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!bgImageUrl) return;
                saveBgCfg({ hidden: !getBgCfg().hidden });
                syncUI();
                rebuild();
            });

            opacityInput.addEventListener('input', () => {
                opacityVal.textContent = opacityInput.value + '%';
                saveBgCfg({ opacity: Number(opacityInput.value) });
                scheduleRebuild();
            });
            blurInput.addEventListener('input', () => {
                blurVal.textContent = blurInput.value + 'px';
                saveBgCfg({ blur: Number(blurInput.value) });
                scheduleRebuild();
            });
            fitSelect.addEventListener('change', () => {
                saveBgCfg({ fit: fitSelect.value });
                syncUI();
                rebuild();
            });
            posButtons.forEach((b) => b.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!bgImageUrl) return;
                saveBgCfg({ position: b.dataset.pos });
                syncUI();
                rebuild();
            }));
            flipXBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!bgImageUrl) return;
                saveBgCfg({ flipX: !getBgCfg().flipX });
                syncUI();
                rebuild();
            });
            flipYBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!bgImageUrl) return;
                saveBgCfg({ flipY: !getBgCfg().flipY });
                syncUI();
                rebuild();
            });
            pickBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                fileInput.click();
            });
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                fileInput.value = '';
                if (!file) return;
                if (!/^image\//.test(file.type)) {
                    note.textContent = '只支持图片文件（jpg / png / webp / gif）';
                    return;
                }
                // 选了新图默认立刻显示，避免停留在上一次的隐藏状态
                saveBgCfg({ hidden: false });
                // 先立即上图（原图 objectURL，零等待），再异步压缩落盘
                setBgImageUrl(URL.createObjectURL(file));
                syncUI();
                rebuild();

                const oversized = file.size > MAX_STORE_BYTES;
                if (oversized) note.textContent = '图片较大，正在压缩后保存…';

                normalizeImage(file).then((blob) => dbPutImage(blob).then(() => blob)).then((blob) => {
                    markHasImage(true);
                    note.textContent = (blob !== file)
                        ? '已压缩到 ' + Math.round(blob.size / 1024) + ' KB 并保存，下次打开自动恢复'
                        : '已保存到本地，下次打开自动恢复';
                }).catch(() => {
                    note.textContent = '图片仅本次会话有效：浏览器存储写入失败';
                });
            });
            resetBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                saveBgCfg({ hidden: false });
                dbDelImage().catch(() => { /* ignore */ });
                markHasImage(false);
                setBgImageUrl('');
                syncUI();
                rebuild();
            });
        }

        // 主题面板在本模块之前已由 createThemePicker 建好；加轮询兜底防时序变化
        let mountTries = 0;
        (function tryMount() {
            const menu = document.querySelector('.dsr-theme-menu');
            if (menu) {
                mountUI(menu);
            } else if (mountTries++ < 40) {
                setTimeout(tryMount, 50);
            }
        })();

        rebuild();

        // 首帧后从 IndexedDB 恢复图片（异步，读完重建一次样式与 UI）
        (function restoreBgImage() {
            if (!mayHaveStoredImage()) return;
            try {
                dbGetImage().then((blob) => {
                    if (!blob) { markHasImage(false); return; }
                    setBgImageUrl(URL.createObjectURL(blob));
                    rebuild();
                    if (typeof bgSyncUI === 'function') bgSyncUI();
                }).catch(() => { /* 无痕模式等场景 IndexedDB 不可用，静默降级为跟随主题 */ });
            } catch (e) { /* ignore */ }
        })();
    })();

    // ====================================================================
    // 个人资料模块（仅本机显示）
    // --------------------------------------------------------------------
    // DeepSeek 服务端不提供头像 / 昵称编辑，本模块只覆盖当前浏览器的显示：
    //   1. 在「系统设置 → 账号管理」面板最上面注入「头像」「名称」两行；
    //   2. 头像压缩成 192×192 的 data URL，与昵称一起存 localStorage；
    //   3. 通过脱敏邮箱定位左下角账号行，替换显示的昵称和字母头像；
    //   4. 跳过弹窗里的真实邮箱，不上传任何数据；
    //   5. 头像只能从本地选择图片，不接入任何第三方头像接口。
    // ====================================================================
    (function installProfileEditor() {
        'use strict';

        const STORE_KEY = 'dsr_profile_v1';
        const TAB_LABELS = ['通用设置', '账号管理', '数据管理', '服务协议'];
        const DEFAULT_PROFILE = { enabled: true, name: '', avatar: '' };
        const MASKED_EMAIL = /^\s*([A-Za-z0-9._%+-]*[*•·]{2,}[A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\s*(?:…|\.{3})?\s*$/;
        const XPATH_MASKED = "//text()[contains(., '@') and (contains(., '*') or contains(., '•') or contains(., '·'))]";
        const SKIP_SELECTOR = '.ds-modal-content, .dsr-acct-rows, .dsr-theme-picker, .dsr-replacer, .ds-copy-toast, textarea, input, select, [contenteditable=""], [contenteditable="true"], [data-dsr-pf-name]';

        let profile = loadProfile();
        let rowsEl = null;
        let nameEditing = false;
        let avatarBusy = false;
        let tabIntentSeq = 0;
        let navObserver = null;
        let observedNav = null;
        let syncingHost = false;
        let scheduled = false;

        // ---------- 存储 ----------
        function normalizeProfile(raw) {
            const o = raw && typeof raw === 'object' ? raw : {};
            let name = typeof o.name === 'string' ? o.name.replace(/\s+/g, ' ').trim() : '';
            if (name.length > 24) name = name.slice(0, 24);
            const avatarValue = typeof o.avatar === 'string' ? o.avatar : '';
            const avatar = /^data:image\//i.test(avatarValue) || /^https?:\/\//i.test(avatarValue)
                ? avatarValue
                : '';
            return {
                enabled: o.enabled !== false,
                name: name,
                avatar: avatar,
            };
        }

        function loadProfile() {
            try {
                const raw = localStorage.getItem(STORE_KEY);
                return normalizeProfile(raw ? JSON.parse(raw) : null);
            } catch (e) {
                return Object.assign({}, DEFAULT_PROFILE);
            }
        }

        function persistProfile() {
            try {
                localStorage.setItem(STORE_KEY, JSON.stringify(profile));
                return true;
            } catch (e) {
                return false;
            }
        }

        // ---------- 应用到头像 / 昵称 ----------
        function notify(message) {
            if (typeof showToast !== 'function') return;
            try { showToast(message); } catch (e) { /* ignore */ }
        }

        function cssUrl(url) {
            return 'url("' + String(url)
                .replace(/\\/g, '\\\\')
                .replace(/"/g, '\\"')
                .replace(/[\r\n]/g, '') + '")';
        }

        function isRoundish(el, rect, cs) {
            const raw = cs.borderRadius || '';
            const half = Math.min(rect.width, rect.height) / 2;
            const tokens = raw.split(/[\s/]+/).filter(Boolean);
            for (let i = 0; i < tokens.length; i++) {
                const token = tokens[i];
                const value = parseFloat(token);
                if (!Number.isFinite(value)) continue;
                if (token.indexOf('%') !== -1) {
                    if (value >= 40) return true;
                } else if (value >= half - 2) {
                    return true;
                }
            }
            return false;
        }

        function isAvatarCandidate(el, anchorRect) {
            if (!el || !anchorRect) return false;
            if (el === document.body || el === document.documentElement) return false;
            const rect = el.getBoundingClientRect();
            if (rect.width < 16 || rect.height < 16) return false;
            if (rect.width > 128 || rect.height > 128) return false;
            if (Math.abs(rect.width - rect.height) > Math.max(3, rect.width * 0.18)) return false;
            if (rect.left > anchorRect.left + 2) return false;
            const anchorCenterY = anchorRect.top + anchorRect.height / 2;
            const centerY = rect.top + rect.height / 2;
            if (Math.abs(centerY - anchorCenterY) > Math.max(18, anchorRect.height)) return false;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') return false;
            return isRoundish(el, rect, cs);
        }

        function findAvatar(scope, anchorEl) {
            if (!scope || !anchorEl) return null;
            const anchorRect = anchorEl.getBoundingClientRect();
            if (!anchorRect.width && !anchorRect.height) return null;

            // 当前版本的稳定类名；类名改版后走下面的几何查找
            const exact = scope.querySelector('.ede5bc47');
            if (exact && isAvatarCandidate(exact, anchorRect)) return exact;

            let best = null;
            let bestScore = Infinity;
            let node = scope;
            for (let depth = 0; depth < 3 && node && node !== document.body; depth++, node = node.parentElement) {
                const candidates = node.querySelectorAll('div, span, img, i, button, a');
                for (let i = 0; i < candidates.length; i++) {
                    const el = candidates[i];
                    if (el === anchorEl || el.contains(anchorEl) || anchorEl.contains(el)) continue;
                    if (!isAvatarCandidate(el, anchorRect)) continue;
                    const text = (el.textContent || '').trim();
                    if (el.tagName !== 'IMG' && text.length > 2) continue;
                    const rect = el.getBoundingClientRect();
                    const centerY = rect.top + rect.height / 2;
                    const anchorCenterY = anchorRect.top + anchorRect.height / 2;
                    const gap = anchorRect.left - rect.right;
                    const score = Math.abs(centerY - anchorCenterY) * 4 + Math.abs(gap) + Math.max(0, 40 - rect.width);
                    if (score < bestScore) {
                        bestScore = score;
                        best = el;
                    }
                }
                if (best) break;
            }
            return best;
        }

        function findAccountRow(anchorEl) {
            if (!anchorEl) return null;
            if (anchorEl.closest('.ds-modal-content')) return null;
            let el = anchorEl;
            for (let depth = 0; depth < 4 && el && el !== document.body; depth++, el = el.parentElement) {
                const avatar = findAvatar(el, anchorEl);
                if (avatar) return { row: el, avatar: avatar };
            }
            return null;
        }

        function collectAnchors() {
            const anchors = [];
            if (!document.body) return anchors;
            let snapshot = null;
            try {
                snapshot = document.evaluate(XPATH_MASKED, document.body, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
            } catch (e) {
                snapshot = null;
            }
            if (snapshot) {
                for (let i = 0; i < snapshot.snapshotLength; i++) {
                    const node = snapshot.snapshotItem(i);
                    if (!node || !node.nodeValue) continue;
                    if (!MASKED_EMAIL.test(node.nodeValue)) continue;
                    const parent = node.parentElement;
                    if (!parent || parent.closest(SKIP_SELECTOR)) continue;
                    anchors.push({ node: node, el: parent });
                }
            }
            // 昵称替换后，用昵称 span 作为锚点继续维护头像
            const names = document.querySelectorAll('[data-dsr-pf-name]');
            for (let i = 0; i < names.length; i++) {
                const span = names[i];
                if (span.closest('.ds-modal-content')) continue;
                anchors.push({ span: span, el: span.parentElement || span });
            }
            return anchors;
        }

        function applyAvatar(el) {
            if (!el || !profile.avatar) return;
            const src = profile.avatar;

            if (el.tagName === 'IMG') {
                if (el.getAttribute('data-dsr-pf-avatar-src') === src && el.getAttribute('src') === src) return;
                if (!el.hasAttribute('data-dsr-pf-orig-src')) {
                    el.setAttribute('data-dsr-pf-orig-src', el.getAttribute('src') || '');
                }
                el.setAttribute('src', src);
                el.style.objectFit = 'cover';
                el.setAttribute('data-dsr-pf-avatar', '1');
                el.setAttribute('data-dsr-pf-avatar-src', src);
                return;
            }

            const current = el.style.backgroundImage || '';
            if (el.getAttribute('data-dsr-pf-avatar-src') === src && current && current !== 'none') return;
            if (!el.hasAttribute('data-dsr-pf-orig-style')) {
                el.setAttribute('data-dsr-pf-orig-style', el.getAttribute('style') || '');
            }
            el.style.backgroundImage = cssUrl(src);
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center center';
            el.style.backgroundRepeat = 'no-repeat';
            el.style.color = 'transparent';
            el.setAttribute('data-dsr-pf-avatar', '1');
            el.setAttribute('data-dsr-pf-avatar-src', src);

            const children = el.querySelectorAll('*');
            for (let i = 0; i < children.length; i++) {
                const child = children[i];
                if (!child.hasAttribute('data-dsr-pf-child-style')) {
                    child.setAttribute('data-dsr-pf-child-style', child.getAttribute('style') || '');
                }
                child.style.visibility = 'hidden';
            }
        }

        function replaceNameNode(node) {
            if (!profile.name) return null;
            const value = node.nodeValue;
            const match = MASKED_EMAIL.exec(value);
            if (!match) return null;
            const email = match[1];
            const start = match.index + match[0].indexOf(email);
            const end = start + email.length;

            const span = document.createElement('span');
            span.setAttribute('data-dsr-pf-name', '1');
            span.setAttribute('data-dsr-pf-orig', email);
            span.textContent = profile.name;
            span.style.font = 'inherit';
            span.style.color = 'inherit';
            span.style.letterSpacing = 'inherit';

            const fragment = document.createDocumentFragment();
            if (start > 0) fragment.appendChild(document.createTextNode(value.slice(0, start)));
            fragment.appendChild(span);
            if (end < value.length) fragment.appendChild(document.createTextNode(value.slice(end)));
            node.parentNode.replaceChild(fragment, node);
            return span;
        }

        function restoreNames() {
            const spans = document.querySelectorAll('[data-dsr-pf-name]');
            for (let i = 0; i < spans.length; i++) {
                const span = spans[i];
                const original = span.getAttribute('data-dsr-pf-orig') || '';
                span.replaceWith(document.createTextNode(original));
            }
        }

        function restoreAvatars() {
            const avatars = document.querySelectorAll('[data-dsr-pf-avatar]');
            for (let i = 0; i < avatars.length; i++) {
                const el = avatars[i];
                if (el.tagName === 'IMG') {
                    const original = el.getAttribute('data-dsr-pf-orig-src');
                    if (original !== null) {
                        if (original) el.setAttribute('src', original);
                        else el.removeAttribute('src');
                        el.removeAttribute('data-dsr-pf-orig-src');
                    }
                    if (el.style.objectFit === 'cover') el.style.objectFit = '';
                } else {
                    const children = el.querySelectorAll('[data-dsr-pf-child-style]');
                    for (let j = 0; j < children.length; j++) {
                        const child = children[j];
                        const childStyle = child.getAttribute('data-dsr-pf-child-style');
                        if (childStyle) child.setAttribute('style', childStyle);
                        else child.removeAttribute('style');
                        child.removeAttribute('data-dsr-pf-child-style');
                    }
                    const original = el.getAttribute('data-dsr-pf-orig-style');
                    if (original !== null) {
                        if (original) el.setAttribute('style', original);
                        else el.removeAttribute('style');
                        el.removeAttribute('data-dsr-pf-orig-style');
                    }
                }
                el.removeAttribute('data-dsr-pf-avatar');
                el.removeAttribute('data-dsr-pf-avatar-src');
            }
        }

        function applyProfileToPage() {
            if (!document.body) return;
            if (!profile.name && !profile.avatar) {
                restoreNames();
                restoreAvatars();
                return;
            }
            if (!profile.name) restoreNames();
            if (!profile.avatar) restoreAvatars();

            const anchors = collectAnchors();
            const seen = new Set();
            for (let i = 0; i < anchors.length; i++) {
                const anchor = anchors[i];
                const anchorEl = anchor.el;
                if (!anchorEl || !anchorEl.isConnected) continue;
                if (anchorEl.closest('.ds-modal-content')) continue;

                const row = findAccountRow(anchorEl);
                if (!row) continue;

                if (profile.avatar && !seen.has(row.avatar)) {
                    applyAvatar(row.avatar);
                    seen.add(row.avatar);
                }
                if (anchor.span) {
                    if (anchor.span.textContent !== profile.name) anchor.span.textContent = profile.name;
                } else if (anchor.node && profile.name) {
                    replaceNameNode(anchor.node);
                }
            }
        }

        // ---------- 账号管理面板里的两行 ----------
        function ensureStyle() {
            if (document.getElementById('dsr-acct-style')) return;
            const style = document.createElement('style');
            style.id = 'dsr-acct-style';
            style.textContent = `
                .dsr-acct-rows {
                    box-sizing: border-box;
                    width: 100%;
                    margin: 0;
                    padding: 4px 24px 0;
                    background: transparent;
                }
                .dsr-acct-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                    min-height: 60px;
                    padding: 12px 0;
                    box-sizing: border-box;
                }
                .dsr-acct-label {
                    flex: 0 0 auto;
                    color: var(--dsw-alias-label-primary, #e8e8e8);
                    font-size: 14px;
                    line-height: 22px;
                }
                .dsr-acct-right {
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 6px;
                    row-gap: 6px;
                    flex-wrap: wrap;
                    min-width: 0;
                }
                .dsr-acct-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                    max-width: 100%;
                    margin: 0;
                    padding: 4px 8px;
                    border: 0;
                    border-radius: 8px;
                    background: transparent;
                    color: inherit;
                    font: inherit;
                    text-align: left;
                    cursor: pointer;
                    transition: background-color .15s ease;
                }
                .dsr-acct-btn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.06)); }
                .dsr-acct-value {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    max-width: 260px;
                    color: var(--dsw-alias-label-primary, #e8e8e8);
                    font-size: 14px;
                }
                .dsr-acct-avatar-preview {
                    width: 32px;
                    height: 32px;
                    flex: 0 0 32px;
                    border-radius: 50%;
                    background-color: var(--dsw-alias-bg-skeleton, rgba(255,255,255,.08));
                    background-size: cover;
                    background-position: center;
                    background-repeat: no-repeat;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    color: var(--dsw-alias-label-tertiary, #8c8c8c);
                    font-size: 15px;
                    font-weight: 500;
                }
                .dsr-acct-avatar-preview.has-image span { display: none; }
                .dsr-acct-remove {
                    margin: 0;
                    padding: 4px 6px;
                    border: 0;
                    border-radius: 6px;
                    background: transparent;
                    color: var(--dsw-alias-label-tertiary, #8c8c8c);
                    font: inherit;
                    font-size: 12px;
                    cursor: pointer;
                }
                .dsr-acct-remove:hover { color: var(--dsw-alias-label-primary, #fff); }
                .dsr-acct-pencil { width: 14px; height: 14px; flex: 0 0 14px; color: #000; opacity: 1; }
                body[data-ds-dark-theme] .dsr-acct-pencil { color: inherit; opacity: .55; }
                .dsr-acct-name-input {
                    width: 200px;
                    max-width: 100%;
                    height: 32px;
                    padding: 0 10px;
                    box-sizing: border-box;
                    border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.16));
                    border-radius: 8px;
                    background: var(--dsw-alias-bg-layer-3, rgba(255,255,255,.04));
                    color: inherit;
                    font: inherit;
                    font-size: 14px;
                    outline: none;
                }
                .dsr-acct-name-input:focus { border-color: var(--dsw-alias-brand-primary, #4d6bfe); }
                .dsr-acct-btn.is-busy { opacity: .55; pointer-events: none; }
                @media (max-width: 560px) {
                    .dsr-acct-value { max-width: 150px; }
                    .dsr-acct-name-input { width: 140px; }
                }
            `;
            (document.head || document.documentElement).appendChild(style);
        }

        function findSettingsModal() {
            const dialogs = document.querySelectorAll('.ds-modal-content[role="dialog"]');
            for (let i = 0; i < dialogs.length; i++) {
                const modal = dialogs[i];
                const title = modal.querySelector('.ds-modal-content__title');
                if (title && (title.textContent || '').trim() === '系统设置') return modal;
            }
            const allDialogs = document.querySelectorAll('[role="dialog"]');
            for (let i = 0; i < allDialogs.length; i++) {
                const modal = allDialogs[i];
                const txt = modal.textContent || '';
                if (txt.indexOf('系统设置') !== -1 && txt.indexOf('通用设置') !== -1 && txt.indexOf('账号管理') !== -1) return modal;
            }
            return null;
        }

        function getTabs(modal) {
            const tabs = [];
            if (!modal) return tabs;
            const buttons = modal.querySelectorAll('.ds-button');
            for (let i = 0; i < buttons.length; i++) {
                const btn = buttons[i];
                const content = btn.querySelector('.ds-button__content');
                const label = content ? (content.textContent || '').trim() : '';
                if (TAB_LABELS.indexOf(label) !== -1) tabs.push({ el: btn, label: label, content: content });
            }
            if (tabs.length >= 3) return tabs;

            const found = [];
            const walker = document.createTreeWalker(modal, NodeFilter.SHOW_ELEMENT, null);
            let el;
            while ((el = walker.nextNode())) {
                if (el.children.length > 2) continue;
                const text = (el.textContent || '').trim();
                if (TAB_LABELS.indexOf(text) === -1) continue;
                const clickable = el.closest('[role="button"], button, a') || el;
                if (!found.some((item) => item.el === clickable || item.el.contains(clickable))) {
                    found.push({ el: clickable, label: text, content: el });
                }
            }
            return found;
        }

        function tabHasActiveBg(tab) {
            if (!tab || !tab.el) return false;
            try {
                const bg = getComputedStyle(tab.el).backgroundColor;
                return !!bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)';
            } catch (e) {
                return false;
            }
        }

        function findActiveTab(tabs) {
            const list = tabs.filter((t) => t.el);
            if (!list.length) return null;

            // 站点用额外 class 标记当前标签；先按唯一 class 找，避免 hover 背景误判
            const counts = new Map();
            for (let i = 0; i < list.length; i++) {
                Array.from(list[i].el.classList).forEach((name) => {
                    counts.set(name, (counts.get(name) || 0) + 1);
                });
            }
            const unique = list.filter((t) => Array.from(t.el.classList).some((name) => (
                counts.get(name) === 1 && name.indexOf('dsr-') !== 0
            )));
            const withBg = (arr) => arr.find((t) => tabHasActiveBg(t));
            const uniqueActive = withBg(unique) || unique.find((t) => t.el.classList.contains('_699d482'));
            if (uniqueActive) return uniqueActive;

            return withBg(list) || null;
        }

        function findAccountContent(modal) {
            if (!modal) return null;
            const contents = modal.querySelectorAll('.ds-scroll-area__content');
            for (let i = 0; i < contents.length; i++) {
                const el = contents[i];
                if (el.closest('.ds-modal-content') !== modal) continue;
                if (el.children.length) return el;
            }
            return contents[0] || null;
        }

        function getSiteAvatarLetter() {
            const anchors = collectAnchors();
            for (let i = 0; i < anchors.length; i++) {
                const anchor = anchors[i];
                if (!anchor.el || anchor.el.closest('.ds-modal-content')) continue;
                const row = findAccountRow(anchor.el);
                if (!row) continue;
                const text = (row.avatar.textContent || '').trim();
                if (text && text.length <= 2) return text.charAt(0).toUpperCase();
            }
            return 'Q';
        }

        function getAccountEmail() {
            const named = document.querySelector('[data-dsr-pf-name]');
            if (named) {
                const original = named.getAttribute('data-dsr-pf-orig');
                if (original) return original;
            }
            const anchors = collectAnchors();
            for (let i = 0; i < anchors.length; i++) {
                const anchor = anchors[i];
                if (!anchor.node) continue;
                const match = MASKED_EMAIL.exec(anchor.node.nodeValue || '');
                if (match) return match[1];
            }
            for (let i = 0; i < anchors.length; i++) {
                const anchor = anchors[i];
                if (anchor.span) {
                    const original = anchor.span.getAttribute('data-dsr-pf-orig');
                    if (original) return original;
                }
            }
            return '';
        }

        function imageToAvatar(file) {
            return new Promise((resolve, reject) => {
                const url = URL.createObjectURL(file);
                const img = new Image();
                img.onload = () => {
                    try {
                        const size = 192;
                        const canvas = document.createElement('canvas');
                        canvas.width = size;
                        canvas.height = size;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) throw new Error('canvas');
                        const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
                        const w = img.naturalWidth * scale;
                        const h = img.naturalHeight * scale;
                        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
                        let data = canvas.toDataURL('image/webp', 0.9);
                        if (!/^data:image\/webp/i.test(data)) data = canvas.toDataURL('image/png');
                        if (data.length > 500 * 1024) data = canvas.toDataURL('image/jpeg', 0.82);
                        resolve(data);
                    } catch (e) {
                        reject(e);
                    } finally {
                        URL.revokeObjectURL(url);
                    }
                };
                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('decode'));
                };
                img.src = url;
            });
        }

        function renderRows() {
            if (!rowsEl || !rowsEl.isConnected) return;
            if (nameEditing && !rowsEl.querySelector('.dsr-acct-name-input')) nameEditing = false;

            const preview = rowsEl.querySelector('[data-role="avatar-preview"]');
            const letter = rowsEl.querySelector('[data-role="avatar-letter"]');
            const avatarText = rowsEl.querySelector('[data-role="avatar-text"]');
            const removeBtn = rowsEl.querySelector('[data-role="avatar-remove"]');
            const avatarBtn = rowsEl.querySelector('[data-role="avatar-btn"]');

            if (preview) {
                if (profile.avatar) {
                    preview.classList.add('has-image');
                    preview.style.backgroundImage = cssUrl(profile.avatar);
                } else {
                    preview.classList.remove('has-image');
                    preview.style.backgroundImage = '';
                    if (letter) {
                        const nextLetter = getSiteAvatarLetter();
                        if (letter.textContent !== nextLetter) letter.textContent = nextLetter;
                    }
                }
            }
            if (avatarText) {
                const nextText = avatarBusy ? '处理中…' : (profile.avatar ? '更换头像' : '选择头像');
                if (avatarText.textContent !== nextText) avatarText.textContent = nextText;
            }
            if (avatarBtn) avatarBtn.classList.toggle('is-busy', avatarBusy);
            if (removeBtn) removeBtn.style.display = profile.avatar && !avatarBusy ? '' : 'none';

            if (!nameEditing) {
                const nameText = rowsEl.querySelector('[data-role="name-text"]');
                if (nameText) {
                    const email = getAccountEmail();
                    const nextName = profile.name || email || '未设置';
                    if (nameText.textContent !== nextName) nameText.textContent = nextName;
                    const nextTitle = profile.name || email || '';
                    if (nameText.title !== nextTitle) nameText.title = nextTitle;
                }
            }
        }

        function buildRows() {
            const rows = document.createElement('div');
            rows.className = 'dsr-acct-rows';
            rows.setAttribute('data-dsr-acct-rows', '1');
            rows.innerHTML = `
                <div class="dsr-acct-row">
                    <span class="dsr-acct-label">头像</span>
                    <div class="dsr-acct-right">
                        <button type="button" class="dsr-acct-btn" data-role="avatar-btn" title="仅在本机浏览器显示，不会上传或修改账号资料">
                            <span class="dsr-acct-avatar-preview" data-role="avatar-preview"><span data-role="avatar-letter">Q</span></span>
                            <span class="dsr-acct-value" data-role="avatar-text">选择头像</span>
                        </button>
                        <button type="button" class="dsr-acct-remove" data-role="avatar-remove" style="display:none" title="恢复默认头像">移除</button>
                    </div>
                </div>
                <div class="dsr-acct-row">
                    <span class="dsr-acct-label">名称</span>
                    <div class="dsr-acct-right" data-role="name-wrap">
                        <button type="button" class="dsr-acct-btn" data-role="name-btn" title="点击修改名称，仅在本机浏览器显示">
                            <span class="dsr-acct-value" data-role="name-text">未设置</span>
                            <svg class="dsr-acct-pencil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
                        </button>
                    </div>
                </div>
                <input type="file" accept="image/*" hidden data-role="avatar-file">
            `;

            const fileInput = rows.querySelector('[data-role="avatar-file"]');
            const avatarBtn = rows.querySelector('[data-role="avatar-btn"]');
            avatarBtn.addEventListener('click', () => {
                if (avatarBusy) return;
                fileInput.click();
            });
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                fileInput.value = '';
                if (file) handleAvatarFile(file);
            });
            rows.querySelector('[data-role="avatar-remove"]').addEventListener('click', (e) => {
                e.stopPropagation();
                removeAvatar();
            });
            rows.querySelector('[data-role="name-btn"]').addEventListener('click', startNameEdit);
            return rows;
        }

        function syncHostPadding(content) {
            if (!rowsEl || !content) return;
            try {
                const cs = getComputedStyle(content);
                if (cs.paddingLeft) rowsEl.style.paddingLeft = cs.paddingLeft;
                if (cs.paddingRight) rowsEl.style.paddingRight = cs.paddingRight;
            } catch (e) { /* ignore */ }
        }

        function ensureHostForModal() {
            const modal = findSettingsModal();
            if (!modal) return null;
            const content = findAccountContent(modal);
            const scroll = content && content.parentElement;
            if (!scroll) return null;
            return ensureHost(scroll, content);
        }

        function removeHost() {
            const hosts = document.querySelectorAll('.dsr-acct-rows');
            for (let i = 0; i < hosts.length; i++) {
                const host = hosts[i];
                const input = host.querySelector('.dsr-acct-name-input');
                if (input) commitName(input.value);
                host.remove();
            }
            rowsEl = null;
            nameEditing = false;
        }

        function syncHostVisibility() {
            if (syncingHost) return;
            syncingHost = true;
            try {
                const modal = findSettingsModal();
                if (!modal || modal.getClientRects().length === 0) {
                    removeHost();
                    return;
                }
                const tabs = getTabs(modal);
                if (tabs.length < 3) return;
                const active = findActiveTab(tabs);
                if (!active) return;
                if (active.label !== '账号管理') {
                    removeHost();
                    return;
                }
                ensureHostForModal();
            } finally {
                syncingHost = false;
            }
        }

        function ensureHost(scroll, content) {
            if (!scroll || !content) return null;
            // 宿主只在该标签激活时存在，放在滚动容器里、React 内容区之外
            let host = scroll.querySelector(':scope > .dsr-acct-rows');
            if (!host) {
                const stale = document.querySelectorAll('.dsr-acct-rows');
                for (let i = 0; i < stale.length; i++) {
                    const oldHost = stale[i];
                    const oldInput = oldHost.querySelector('.dsr-acct-name-input');
                    if (oldInput) commitName(oldInput.value);
                    oldHost.remove();
                }
                host = buildRows();
                scroll.insertBefore(host, content);
                nameEditing = false;
            }
            rowsEl = host;
            syncHostPadding(content);
            renderRows();
            return host;
        }

        function handleAvatarFile(file) {
            if (!file || avatarBusy) return;
            if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
                notify('仅支持 JPG / PNG / WebP / GIF');
                return;
            }
            if (file.size > 12 * 1024 * 1024) {
                notify('图片超过 12MB，请换一张');
                return;
            }
            avatarBusy = true;
            renderRows();
            imageToAvatar(file).then((data) => {
                profile = normalizeProfile(Object.assign({}, profile, { avatar: data, enabled: true }));
                const saved = persistProfile();
                restoreAvatars();
                applyProfileToPage();
                avatarBusy = false;
                renderRows();
                notify(saved ? '头像已更新（仅本机）' : '头像仅本次会话生效');
            }).catch(() => {
                avatarBusy = false;
                renderRows();
                notify('图片读取失败，请换一张');
            });
        }

        function removeAvatar() {
            if (avatarBusy) return;
            profile = normalizeProfile(Object.assign({}, profile, { avatar: '', enabled: true }));
            const saved = persistProfile();
            restoreAvatars();
            applyProfileToPage();
            renderRows();
            notify(saved ? '已恢复默认头像' : '已恢复默认头像（仅本次会话）');
        }

        function commitName(value) {
            const next = normalizeProfile(Object.assign({}, profile, { name: value, enabled: true }));
            if (next.name === profile.name) return;
            profile = next;
            const saved = persistProfile();
            restoreNames();
            applyProfileToPage();
            notify(saved ? (profile.name ? '名称已更新（仅本机）' : '已恢复原邮箱显示') : '仅本次会话生效');
        }

        function startNameEdit() {
            if (!rowsEl || !rowsEl.isConnected || nameEditing || avatarBusy) return;
            const wrap = rowsEl.querySelector('[data-role="name-wrap"]');
            const btn = rowsEl.querySelector('[data-role="name-btn"]');
            if (!wrap || !btn) return;

            nameEditing = true;
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'dsr-acct-name-input';
            input.maxLength = 24;
            input.value = profile.name || '';
            input.placeholder = getAccountEmail() || '输入名称';
            input.setAttribute('aria-label', '名称');
            btn.style.display = 'none';
            wrap.appendChild(input);
            input.focus();
            input.select();

            let done = false;
            const finish = (save) => {
                if (done) return;
                done = true;
                const value = input.value;
                input.remove();
                btn.style.display = '';
                nameEditing = false;
                if (save) commitName(value);
                renderRows();
            };

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    finish(true);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    finish(false);
                }
            });
            input.addEventListener('blur', () => finish(true));
        }

        function ensureUI() {
            ensureStyle();
            const modal = findSettingsModal();
            if (!modal || modal.getClientRects().length === 0) {
                removeHost();
                if (navObserver) {
                    navObserver.disconnect();
                    navObserver = null;
                }
                observedNav = null;
                return;
            }
            const tabs = getTabs(modal);
            if (tabs.length < 3) return;
            const nav = tabs[0].el.parentElement;
            if (!nav) return;

            if (nav !== observedNav) {
                if (navObserver) navObserver.disconnect();
                observedNav = nav;
                navObserver = new MutationObserver(() => syncHostVisibility());
                navObserver.observe(nav, {
                    attributes: true,
                    attributeFilter: ['class', 'aria-selected'],
                    subtree: true,
                });
            }

            const active = findActiveTab(tabs);
            if (!active) return;
            if (active.label !== '账号管理') {
                removeHost();
                return;
            }
            const content = findAccountContent(modal);
            if (!content) return;
            const scroll = content.parentElement;
            if (!scroll) return;
            ensureHost(scroll, content);
        }

        function onTabIntent(e) {
            const target = e && e.target;
            if (!target || !target.closest) return;
            if (!target.closest('.ds-modal-content')) return;
            const btn = target.closest('.ds-button');
            if (!btn) return;
            const content = btn.querySelector('.ds-button__content');
            const label = content ? (content.textContent || '').trim() : '';
            if (TAB_LABELS.indexOf(label) === -1) return;

            const show = label === '账号管理';
            const seq = ++tabIntentSeq;
            if (show) {
                ensureHostForModal();
                if (rowsEl) {
                    const modal = findSettingsModal();
                    const panel = modal ? findAccountContent(modal) : null;
                    syncHostPadding(panel);
                    renderRows();
                }
            } else {
                removeHost();
            }

            // React 替换内容时可能重建滚动区；在点击后的同一帧和短延时补一次
            const recheck = () => {
                if (seq !== tabIntentSeq) return;
                if (show) {
                    ensureHostForModal();
                    if (!rowsEl) return;
                    const m = findSettingsModal();
                    const p = m ? findAccountContent(m) : null;
                    syncHostPadding(p);
                    renderRows();
                } else {
                    removeHost();
                }
            };
            requestAnimationFrame(recheck);
            setTimeout(recheck, 0);
            setTimeout(recheck, 60);
        }

        function schedule() {
            if (scheduled) return;
            scheduled = true;
            setTimeout(() => {
                scheduled = false;
                if (document.hidden) return;
                ensureUI();
                applyProfileToPage();
            }, 120);
        }

        function start() {
            if (!document.body) return;
            ensureStyle();
            ensureUI();
            applyProfileToPage();

            const observer = new MutationObserver(schedule);
            observer.observe(document.body, { childList: true, subtree: true });

            // 点击/键盘切换设置标签时立即切宿主显示；内容区更新后由 nav 观察器/兜底再校正
            document.addEventListener('click', (e) => {
                if (e.target && e.target.closest && e.target.closest('.ds-modal-content')) {
                    onTabIntent(e);
                    schedule();
                }
            }, true);
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                if (e.target && e.target.closest && e.target.closest('.ds-modal-content')) {
                    onTabIntent(e);
                    schedule();
                }
            }, true);
            window.addEventListener('resize', () => {
                if (!rowsEl || !rowsEl.isConnected) return;
                const modal = findSettingsModal();
                const content = modal ? findAccountContent(modal) : null;
                syncHostPadding(content);
            });

            setInterval(() => {
                if (document.hidden) return;
                ensureUI();
                applyProfileToPage();
            }, 1500);

            setTimeout(() => { ensureUI(); applyProfileToPage(); }, 500);
            setTimeout(() => { ensureUI(); applyProfileToPage(); }, 1500);
        }

        if (document.body) start();
        else document.addEventListener('DOMContentLoaded', start, { once: true });
    })();


})();
