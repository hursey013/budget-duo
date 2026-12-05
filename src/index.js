import React from 'react';
import ReactDOM from 'react-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from './tailwind.js';
import { Provider } from 'react-redux';

import './tailwind.css';
import configureStore from './store';
import * as serviceWorker from './serviceWorker';
import Firebase, { FirebaseContext } from './components/Firebase';
import { useFirebaseEmulators } from './components/Firebase/firebase';
import GlobalStyle from './components/GlobalStyle';
import App from './components/App';

const rootElement = document.getElementById('root');

const renderApp = () => {
  let firebase;
  try {
    firebase = new Firebase();
  } catch (error) {
    if (!useFirebaseEmulators) {
      throw error;
    }
    ReactDOM.render(
      <main>
        <h1>Firebase emulator setup</h1>
        <p role="alert">{error.message}</p>
      </main>,
      rootElement
    );
    return;
  }

  ReactDOM.render(
    <Provider store={configureStore()}>
      <FirebaseContext.Provider value={firebase}>
        <ThemeProvider theme={theme}>
          <GlobalStyle />
          <App />
        </ThemeProvider>
      </FirebaseContext.Provider>
    </Provider>,
    rootElement
  );
};

renderApp();

serviceWorker.unregister();
