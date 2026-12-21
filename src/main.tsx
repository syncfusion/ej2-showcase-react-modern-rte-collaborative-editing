import { createRoot } from 'react-dom/client';
import { registerLicense } from '@syncfusion/ej2-base';
import '@syncfusion/ej2-tailwind3-theme/styles/sidebar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/list-view/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/avatar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/timeline/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/badge/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/richtexteditor-ui/index.css';
import './styles/colors.css';
import './styles/typography.css';
import './styles/spacing.css';
import './styles/theme.css';
import './styles/globals.css';
import './styles/app.css';
import App from './App';

// Register Syncfusion license
registerLicense('YOUR_LICENSE_KEY');

createRoot(document.getElementById('root')!).render(
    <App />
);
