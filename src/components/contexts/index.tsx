import React, { createContext, useState, ReactNode } from 'react';

interface MyContextValue {
  state: boolean;
  updateState: (newState: boolean) => void;
}

const MyContext = createContext<MyContextValue | undefined>(undefined);

interface MyProviderProps {
  children: ReactNode;
}

const MyProvider: React.FC<MyProviderProps> = ({ children }) => {
  const [state, setState] = useState(false);

  const updateState = (newState: boolean) => {
    setState(newState);
  };

  const contextValue: MyContextValue = {
    state,
    updateState,
  };

  return (
    <MyContext.Provider value={contextValue}>
      {children}
    </MyContext.Provider>
  );
};

export { MyContext, MyProvider };