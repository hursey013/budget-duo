import { BrowserRouter, Route, Routes } from 'react-router-dom';

import * as ROUTES from '../constants/routes';
import Home from './Home';
import SignIn from './SignIn';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.SIGN_IN} element={<SignIn />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
