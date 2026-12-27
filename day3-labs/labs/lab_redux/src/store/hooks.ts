import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';

// Typed once here, so components do not repeat RootState and AppDispatch.
// AppDispatch also knows about thunks; the plain Dispatch type does not.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
