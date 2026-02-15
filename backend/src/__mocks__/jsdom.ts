// Mock JSDOM for Jest tests
export class JSDOM {
  window: any;
  
  constructor(_html?: string) {
    this.window = {
      document: {},
    };
  }
}
