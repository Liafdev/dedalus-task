import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';

// Initialize Angular's testing environment WITHOUT zone.js
getTestBed().resetTestEnvironment();
getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting()
);

// (Optional: quiet some DOM warnings for libs)
Object.defineProperty(document, 'doctype', { value: '<!DOCTYPE html>' });
