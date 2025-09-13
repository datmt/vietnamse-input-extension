export class TelexConverter {
  private static instance: TelexConverter;

  // Tone mark constants
  private readonly TONE = {
    SAC: 1,      // Acute accent (s)
    HUYEN: 2,    // Grave accent (f)
    HOI: 3,      // Hook above (r)
    NGA: 4,      // Tilde (x)
    NANG: 5,     // Dot below (j)
    MU: 6,       // Circumflex (a/e/o)
    MOC: 7,      // Horn (w/o/u/a)
    TRANG: 8,    // Breve (w/a)
    NGANG: 9     // Bar through (d)
  };

  // Telex method mapping
  private readonly telexMap: Record<string, number> = {
    "s": this.TONE.SAC,
    "f": this.TONE.HUYEN,
    "r": this.TONE.HOI,
    "x": this.TONE.NGA,
    "j": this.TONE.NANG,
    "a": this.TONE.MU,
    "e": this.TONE.MU,
    "o": this.TONE.MU,
    "w": this.TONE.MOC,
    "d": this.TONE.NGANG,
  };

  // Bidirectional mapping tables - based on VNKeys.js
  private readonly mapSac: Record<string, string> = {
    "á": "a", "Á": "A", "ắ": "ă", "Ắ": "Ă", "ấ": "â", "Ấ": "Â",
    "é": "e", "É": "E", "ế": "ê", "Ế": "Ê",
    "í": "i", "Í": "I",
    "ó": "o", "Ó": "O", "ố": "ô", "Ố": "Ô", "ớ": "ơ", "Ớ": "Ơ",
    "ú": "u", "Ú": "U", "ứ": "ư", "Ứ": "Ư",
    "ý": "y", "Ý": "Y",
    // Adding tone marks
    "a": "á", "A": "Á", "ă": "ắ", "Ă": "Ắ", "â": "ấ", "Â": "Ấ",
    "e": "é", "E": "É", "ê": "ế", "Ê": "Ế",
    "i": "í", "I": "Í",
    "o": "ó", "O": "Ó", "ô": "ố", "Ô": "Ố", "ơ": "ớ", "Ơ": "Ớ",
    "u": "ú", "U": "Ú", "ư": "ứ", "Ư": "Ứ",
    "y": "ý", "Y": "Ý"
  };

  private readonly mapHuyen: Record<string, string> = {
    "à": "a", "À": "A", "ằ": "ă", "Ằ": "Ă", "ầ": "â", "Ầ": "Â",
    "è": "e", "È": "E", "ề": "ê", "Ề": "Ê",
    "ì": "i", "Ì": "I",
    "ò": "o", "Ò": "O", "ồ": "ô", "Ồ": "Ô", "ờ": "ơ", "Ờ": "Ơ",
    "ù": "u", "Ù": "U", "ừ": "ư", "Ừ": "Ư",
    "ỳ": "y", "Ỳ": "Y",
    // Adding tone marks
    "a": "à", "A": "À", "ă": "ằ", "Ă": "Ằ", "â": "ầ", "Â": "Ầ",
    "e": "è", "E": "È", "ê": "ề", "Ê": "Ề",
    "i": "ì", "I": "Ì",
    "o": "ò", "O": "Ò", "ô": "ồ", "Ô": "Ồ", "ơ": "ờ", "Ơ": "Ờ",
    "u": "ù", "U": "Ù", "ư": "ừ", "Ư": "Ừ",
    "y": "ỳ", "Y": "Ỳ"
  };

  private readonly mapHoi: Record<string, string> = {
    "ả": "a", "Ả": "A", "ẳ": "ă", "Ẳ": "Ă", "ẩ": "â", "Ẩ": "Â",
    "ẻ": "e", "Ẻ": "E", "ể": "ê", "Ể": "Ê",
    "ỉ": "i", "Ỉ": "I",
    "ỏ": "o", "Ỏ": "O", "ổ": "ô", "Ổ": "Ô", "ở": "ơ", "Ở": "Ơ",
    "ủ": "u", "Ủ": "U", "ử": "ư", "Ử": "Ư",
    "ỷ": "y", "Ỷ": "Y",
    // Adding tone marks
    "a": "ả", "A": "Ả", "ă": "ẳ", "Ă": "Ẳ", "â": "ẩ", "Â": "Ẩ",
    "e": "ẻ", "E": "Ẻ", "ê": "ể", "Ê": "Ể",
    "i": "ỉ", "I": "Ỉ",
    "o": "ỏ", "O": "Ỏ", "ô": "ổ", "Ô": "Ổ", "ơ": "ở", "Ơ": "Ở",
    "u": "ủ", "U": "Ủ", "ư": "ử", "Ư": "Ử",
    "y": "ỷ", "Y": "Ỷ"
  };

  private readonly mapNga: Record<string, string> = {
    "ã": "a", "Ã": "A", "ẵ": "ă", "Ẵ": "Ă", "ẫ": "â", "Ẫ": "Â",
    "ẽ": "e", "Ẽ": "E", "ễ": "ê", "Ễ": "Ê",
    "ĩ": "i", "Ĩ": "I",
    "õ": "o", "Õ": "O", "ỗ": "ô", "Ỗ": "Ô", "ỡ": "ơ", "Ỡ": "Ơ",
    "ũ": "u", "Ũ": "U", "ữ": "ư", "Ữ": "Ư",
    "ỹ": "y", "Ỹ": "Y",
    // Adding tone marks
    "a": "ã", "A": "Ã", "ă": "ẵ", "Ă": "Ẵ", "â": "ẫ", "Â": "Ẫ",
    "e": "ẽ", "E": "Ẽ", "ê": "ễ", "Ê": "Ễ",
    "i": "ĩ", "I": "Ĩ",
    "o": "õ", "O": "Õ", "ô": "ỗ", "Ô": "Ỗ", "ơ": "ỡ", "Ơ": "Ỡ",
    "u": "ũ", "U": "Ũ", "ư": "ữ", "Ư": "Ữ",
    "y": "ỹ", "Y": "Ỹ"
  };

  private readonly mapNang: Record<string, string> = {
    "ạ": "a", "Ạ": "A", "ặ": "ă", "Ặ": "Ă", "ậ": "â", "Ậ": "Â",
    "ẹ": "e", "Ẹ": "E", "ệ": "ê", "Ệ": "Ê",
    "ị": "i", "Ị": "I",
    "ọ": "o", "Ọ": "O", "ộ": "ô", "Ộ": "Ô", "ợ": "ơ", "Ợ": "Ơ",
    "ụ": "u", "Ụ": "U", "ự": "ư", "Ự": "Ư",
    "ỵ": "y", "Ỵ": "Y",
    // Adding tone marks
    "a": "ạ", "A": "Ạ", "ă": "ặ", "Ă": "Ặ", "â": "ậ", "Â": "Ậ",
    "e": "ẹ", "E": "Ẹ", "ê": "ệ", "Ê": "Ệ",
    "i": "ị", "I": "Ị",
    "o": "ọ", "O": "Ọ", "ô": "ộ", "Ô": "Ộ", "ơ": "ợ", "Ơ": "Ợ",
    "u": "ụ", "U": "Ụ", "ư": "ự", "Ư": "Ự",
    "y": "ỵ", "Y": "Ỵ"
  };

  private readonly mapMu: Record<string, string> = {
    "â": "a", "Â": "A", "ấ": "ấ", "ầ": "ầ", "ẩ": "ẩ", "ẫ": "ẫ", "ậ": "ậ",
    "ô": "o", "Ô": "O", "ố": "ố", "ồ": "ồ", "ổ": "ổ", "ỗ": "ỗ", "ộ": "ộ",
    "ê": "e", "Ê": "E", "ế": "ế", "ề": "ề", "ể": "ể", "ễ": "ễ", "ệ": "ệ",
    // Adding circumflex
    "a": "â", "A": "Â",
    "o": "ô", "O": "Ô",
    "e": "ê", "E": "Ê"
  };

  private readonly mapMoc: Record<string, string> = {
    "ơ": "o", "Ơ": "O", "ớ": "ớ", "ờ": "ờ", "ở": "ở", "ỡ": "ỡ", "ợ": "ợ",
    "ư": "u", "Ư": "U", "ứ": "ứ", "ừ": "ừ", "ử": "ử", "ữ": "ữ", "ự": "ự",
    // Adding horn
    "o": "ơ", "O": "Ơ",
    "u": "ư", "U": "Ư"
  };

  private readonly mapTrang: Record<string, string> = {
    "ă": "a", "Ă": "A", "ắ": "ắ", "ằ": "ằ", "ẳ": "ẳ", "ẵ": "ẵ", "ặ": "ặ",
    // Adding breve
    "a": "ă", "A": "Ă"
  };

  private readonly mapNgang: Record<string, string> = {
    "đ": "d", "Đ": "D",
    // Adding bar through
    "d": "đ", "D": "Đ"
  };

  public static getInstance(): TelexConverter {
    if (!TelexConverter.instance) {
      TelexConverter.instance = new TelexConverter();
    }
    return TelexConverter.instance;
  }

  // Convert character based on previous character and tone key
  public convertChar(prevChar: string, toneKey: string): string | null {
    const tone = this.telexMap[toneKey.toLowerCase()];
    if (!tone || !prevChar) return null;

    // Handle escape character
    if (prevChar === '\\') return toneKey;

    // Special case for Telex: 'w' can be either MOC or TRANG depending on context
    if (tone === this.TONE.MOC && prevChar.toLowerCase() === 'a') {
      return this.mapTrang[prevChar] || prevChar;
    }

    // Get the appropriate mapping based on tone type
    switch (tone) {
      case this.TONE.SAC:
        return this.mapSac[prevChar] || null;
      case this.TONE.HUYEN:
        return this.mapHuyen[prevChar] || null;
      case this.TONE.HOI:
        return this.mapHoi[prevChar] || null;
      case this.TONE.NGA:
        return this.mapNga[prevChar] || null;
      case this.TONE.NANG:
        return this.mapNang[prevChar] || null;
      case this.TONE.MU:
        return this.mapMu[prevChar] || null;
      case this.TONE.MOC:
        return this.mapMoc[prevChar] || null;
      case this.TONE.TRANG:
        return this.mapTrang[prevChar] || null;
      case this.TONE.NGANG:
        return this.mapNgang[prevChar] || null;
      default:
        return null;
    }
  }

  // Convert text directly (for clipboard conversion)
  public convertText(text: string): string {
    let result = text;

    // Apply all Telex conversions in order
    const telexKeys = Object.keys(this.telexMap);

    for (const key of telexKeys) {
      const tone = this.telexMap[key];
      let mapping: { [key: string]: string };

      switch (tone) {
        case this.TONE.SAC: mapping = this.mapSac; break;
        case this.TONE.HUYEN: mapping = this.mapHuyen; break;
        case this.TONE.HOI: mapping = this.mapHoi; break;
        case this.TONE.NGA: mapping = this.mapNga; break;
        case this.TONE.NANG: mapping = this.mapNang; break;
        case this.TONE.MU: mapping = this.mapMu; break;
        case this.TONE.MOC: mapping = this.mapMoc; break;
        case this.TONE.TRANG: mapping = this.mapTrang; break;
        case this.TONE.NGANG: mapping = this.mapNgang; break;
        default: continue;
      }

      // Apply the mapping
      for (const [base, accented] of Object.entries(mapping)) {
        if (base.length === 1 && accented.length === 1) {
          // Only apply tone addition mappings, not removal
          if (!this.isAccented(base) && this.isAccented(accented)) {
            const pattern = base + key;
            result = result.replace(new RegExp(pattern, 'gi'), accented);
          }
        }
      }
    }

    return result;
  }

  // Check if a character has Vietnamese diacritics
  private isAccented(char: string): boolean {
    return char !== this.removeDiacritics(char);
  }

  // Simple diacritic removal (basic implementation)
  private removeDiacritics(char: string): string {
    const normalized = char.normalize('NFD');
    const diacriticsRemoved = normalized.replace(/[\u0300-\u036f]/g, '');
    return diacriticsRemoved.normalize('NFC');
  }

  // Reset state (no state needed in this implementation)
  public reset(): void {
    // No state to reset in this implementation
  }

  // Handle backspace (no sequence tracking needed)
  public handleBackspace(): void {
    // No sequence tracking needed in this implementation
  }
}

export const telexConverter = TelexConverter.getInstance();