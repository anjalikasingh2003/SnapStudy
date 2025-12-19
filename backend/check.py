import google.generativeai as genai

genai.configure(api_key="AIzaSyDfehCUQo9-8MmBmna0snlPMARPW5hpWvE")

models = genai.list_models()

for m in models:
    print(m.name, " -> supports: ", m.supported_generation_methods)