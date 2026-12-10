import axios from 'axios';
import { appConfig } from '../config/env';

export const api = axios.create({
  baseURL: appConfig.apiUrl
});
