import { createRoot } from 'react-dom/client';
import { ThemeProvider } from 'styled-components';
import { Provider } from 'react-redux';

import './css/app.css';
import { authUserSet } from './actions/session';
import configureStore from './store';
import * as serviceWorker from './serviceWorker';
import Firebase, { FirebaseContext } from './components/Firebase';
import { theme } from './theme';
import App from './components/App';

const root = createRoot(document.getElementById('root'));

async function renderApp() {
  try {
    const firebase = new Firebase();
    await firebase.initializeSignIn();
    const store = configureStore();
    store.dispatch(authUserSet(firebase.auth.currentUser));
    firebase.onAuthStateChanged(user => store.dispatch(authUserSet(user)));
    root.render(
      <Provider store={store}>
        <FirebaseContext.Provider value={firebase}>
          <ThemeProvider theme={theme}>
            <App />
          </ThemeProvider>
        </FirebaseContext.Provider>
      </Provider>
    );
  } catch {
    root.render(
      <main className="container py-8 text-white">
        <h1>BudgetDuo</h1>
        <p role="alert">Could not start BudgetDuo. Check the Firebase configuration and reload.</p>
      </main>
    );
  }
}

renderApp();
serviceWorker.unregister();
