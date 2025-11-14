export interface OllamaResponse {
    id:                 string;
    object:             string;
    created:            number;
    model:              string;
    system_fingerprint: string;
    choices:            Choice[];
    usage:              Usage;
}

export interface Choice {
    index:         number;
    message:       Message;
    finish_reason: string;
}

export interface Message {
    role:      string;
    content:   string;
    reasoning: string;
}

export interface Usage {
    prompt_tokens:     number;
    completion_tokens: number;
    total_tokens:      number;
}
